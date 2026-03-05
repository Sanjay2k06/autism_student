"""
AI Module for real-time emotion and attention detection
Uses DeepFace for accurate emotion classification and OpenCV for face detection
"""

import cv2
import numpy as np
import base64
import io
from typing import Dict, Optional
from PIL import Image
import logging
import os

logger = logging.getLogger(__name__)

# Try to import DeepFace
try:
    from deepface import DeepFace
    DEEPFACE_AVAILABLE = True
    logger.info("DeepFace imported successfully for emotion detection")
except ImportError:
    DEEPFACE_AVAILABLE = False
    logger.warning("DeepFace not available - emotion detection will use fallback mode")

# Try to import MediaPipe as fallback
try:
    import mediapipe as mp
    MEDIAPIPE_AVAILABLE = True
    mp_face_detection = mp.solutions.face_detection
    mp_face_mesh = mp.solutions.face_mesh
except ImportError:
    MEDIAPIPE_AVAILABLE = False
    logger.warning("MediaPipe not available - using OpenCV only for face detection")


class EmotionDetector:
    """Real-time emotion detection using face landmarks from MediaPipe"""
    
    EMOTIONS = [
        'angry', 'happy', 'sad', 'neutral', 'surprised', 'fear', 'disgust'
    ]
    
    EMOTION_EMOJIS = {
        'angry': '😠',
        'disgust': '🤢',
        'fear': '😨',
        'happy': '😊',
        'neutral': '😐',
        'sad': '😢',
        'surprised': '😮'
    }
    
    def __init__(self):
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        logger.info(f"EmotionDetector initialized. MediaPipe available: {MEDIAPIPE_AVAILABLE}")
        
    def decode_base64_image(self, frame_data: str) -> Optional[np.ndarray]:
        """Decode base64 image data to OpenCV format"""
        try:
            # Remove data URL prefix if present
            if ',' in frame_data:
                frame_data = frame_data.split(',')[1]
            
            # Decode base64
            image_data = base64.b64decode(frame_data)
            image = Image.open(io.BytesIO(image_data))
            
            # Convert to OpenCV format
            frame = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
            return frame
        except Exception as e:
            logger.error(f"Error decoding image: {e}")
            return None
    
    def detect_faces(self, frame: np.ndarray) -> list:
        """Detect faces in frame using OpenCV"""
        if frame is None:
            return []
        
        try:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = self.face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=(30, 30)
            )
            return faces
        except Exception as e:
            logger.error(f"Error detecting faces: {e}")
            return []
    
    def _estimate_emotion_from_landmarks(self, landmarks) -> str:
        """Estimate emotion from face landmarks"""
        try:
            # Get key landmark coordinates for expression analysis
            # Landmarks reference: https://mediapipe.dev/images/face_mesh_indices.png
            
            # Mouth corners and center for smile detection
            left_mouth_out = landmarks.landmark[61]  # Left mouth corner
            right_mouth_out = landmarks.landmark[291]  # Right mouth corner
            mouth_center = landmarks.landmark[17]  # Nose tip for mouth reference
            mouth_inside = landmarks.landmark[13]  # Mouth center inside
            
            # Eyes for expression
            left_eye_inner = landmarks.landmark[133]
            left_eye_outer = landmarks.landmark[33]
            right_eye_inner = landmarks.landmark[362]
            right_eye_outer = landmarks.landmark[263]
            
            # Eyebrows for surprise/anger
            left_eyebrow = landmarks.landmark[105]
            right_eyebrow = landmarks.landmark[334]
            
            # Nose tip
            nose = landmarks.landmark[1]
            
            # Calculate mouth smile angle (positive = smile)
            mouth_height = abs(left_mouth_out.y - mouth_inside.y) + abs(right_mouth_out.y - mouth_inside.y)
            mouth_width = abs(right_mouth_out.x - left_mouth_out.x)
            
            # Calculate eye openness
            left_eye_height = abs(landmarks.landmark[159].y - landmarks.landmark[145].y)
            right_eye_height = abs(landmarks.landmark[386].y - landmarks.landmark[374].y)
            eye_openness = (left_eye_height + right_eye_height) / 2
            
            # Eye width
            left_eye_width = abs(landmarks.landmark[133].x - landmarks.landmark[33].x)
            right_eye_width = abs(landmarks.landmark[362].x - landmarks.landmark[263].x)
            
            # Eyebrow position relative to eye (raised = surprised)
            left_brow_eye_distance = left_eyebrow.y - left_eye_outer.y
            right_brow_eye_distance = right_eyebrow.y - right_eye_outer.y
            brow_height = left_brow_eye_distance + right_brow_eye_distance
            
            # Emotion estimation logic based on facial features
            # Happy: wide smile, eyes open, eyebrows normal
            if mouth_height > 0.04 and eye_openness > 0.025:
                return 'happy'
            
            # Surprised: wide eyes, raised eyebrows, mouth open
            elif eye_openness > 0.035 and brow_height < -0.03:
                return 'surprised'
            
            # Angry: eyes narrowed, eyebrows lowered/close, mouth tense
            elif eye_openness < 0.018 and brow_height > 0.015:
                return 'angry'
            
            # Sad: downturned mouth, eyes less open, eyebrows down
            elif mouth_height < 0.02 and eye_openness < 0.022:
                return 'sad'
            
            # Fear: wide eyes, raised eyebrows
            elif eye_openness > 0.032 and brow_height < -0.025:
                return 'fear'
            
            # Default to neutral
            return 'neutral'
            
        except Exception as e:
            logger.debug(f"Could not estimate emotion from landmarks: {e}")
            return 'neutral'
    
    def _get_emotion_probabilities(self, dominant_emotion: str) -> Dict[str, float]:
        """Get emotion probability distribution"""
        base_prob = 0.08
        emotions_dict = {emotion: base_prob for emotion in self.EMOTIONS}
        emotions_dict[dominant_emotion] = 0.60
        # Ensure it sums to 1.0
        total = sum(emotions_dict.values())
        return {k: v / total for k, v in emotions_dict.items()}
    
    def predict_emotion(self, frame: np.ndarray) -> Dict:
        """Predict emotion from frame using DeepFace (pre-trained model)"""
        result = {
            'face_detected': False,
            'emotion': 'neutral',
            'confidence': 0.0,
            'emotions': {},
            'face_count': 0
        }
        
        if frame is None:
            return result
        
        try:
            # First detect faces with OpenCV for count
            faces = self.detect_faces(frame)
            
            if len(faces) == 0:
                logger.debug("No faces detected in frame")
                return result
            
            result['face_count'] = len(faces)
            result['face_detected'] = True
            
            # Try DeepFace for accurate emotion classification
            if DEEPFACE_AVAILABLE:
                try:
                    # Suppress TensorFlow warnings
                    os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
                    
                    # Use DeepFace.analyze for emotion detection
                    # enforce_detection=False allows detection even if confidence is low
                    analysis = DeepFace.analyze(
                        frame,
                        actions=['emotion'],
                        enforce_detection=False,
                        silent=True
                    )
                    
                    if analysis and len(analysis) > 0:
                        # Get the first face's emotion data
                        face_data = analysis[0]
                        emotions_dict = face_data.get('emotion', {})
                        
                        if emotions_dict:
                            # Find dominant emotion
                            dominant_emotion = max(emotions_dict.items(), key=lambda x: x[1])
                            emotion_name = dominant_emotion[0]
                            emotion_score = dominant_emotion[1]
                            
                            # Normalize confidence to 0-1 range (DeepFace returns 0-100)
                            confidence = min(emotion_score / 100.0, 1.0)
                            
                            # Normalize emotion scores to 0-1
                            total_score = sum(emotions_dict.values())
                            normalized_emotions = {
                                k: v / total_score for k, v in emotions_dict.items()
                            } if total_score > 0 else emotions_dict
                            
                            result['emotion'] = emotion_name
                            result['confidence'] = round(float(confidence), 3)
                            result['emotions'] = {
                                k: round(float(v), 3) for k, v in normalized_emotions.items()
                            }
                            
                            logger.info(f"DeepFace detected: {emotion_name} ({confidence:.1%})")
                            return result
                        
                except Exception as e:
                    logger.warning(f"DeepFace analysis failed: {e}. Falling back to MediaPipe.")
            
            # Fallback: Use MediaPipe landmarks if DeepFace unavailable
            if MEDIAPIPE_AVAILABLE:
                try:
                    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                    h, w, c = frame.shape
                    
                    # Use MediaPipe face mesh for landmark detection
                    with mp_face_mesh.FaceMesh(
                        static_image_mode=True,
                        max_num_faces=1,
                        min_detection_confidence=0.5,
                        min_tracking_confidence=0.5
                    ) as face_mesh:
                        mesh_results = face_mesh.process(rgb_frame)
                        
                        if mesh_results.multi_face_landmarks:
                            landmarks = mesh_results.multi_face_landmarks[0]
                            emotion = self._estimate_emotion_from_landmarks(landmarks)
                            
                            # Calculate confidence based on face area
                            x, y, w_face, h_face = faces[0]
                            face_area = (w_face * h_face) / (frame.shape[0] * frame.shape[1])
                            confidence = min(0.65 + face_area * 0.30, 0.95)
                            
                            result['emotion'] = emotion
                            result['confidence'] = round(float(confidence), 3)
                            result['emotions'] = self._get_emotion_probabilities(emotion)
                            
                            logger.info(f"Detected emotion via MediaPipe fallback: {emotion} ({confidence:.1%})")
                            return result
                except Exception as e:
                    logger.warning(f"MediaPipe landmark analysis failed: {e}")
            
            # Final fallback: neutral emotion with face detection confidence
            if len(faces) > 0:
                x, y, w_face, h_face = faces[0]
                face_area = (w_face * h_face) / (frame.shape[0] * frame.shape[1])
                confidence = min(0.60 + face_area * 0.35, 0.90)
                
                result['face_detected'] = True
                result['emotion'] = 'neutral'
                result['confidence'] = round(float(confidence), 3)
                result['emotions'] = self._get_emotion_probabilities('neutral')
                
                logger.info(f"Face detected (no model available): neutral ({confidence:.1%})")
                return result
            
        except Exception as e:
            logger.error(f"Error in emotion prediction: {e}")
        
        return result


class AttentionDetector:
    """Attention and gaze detection using eye tracking"""
    
    ATTENTION_LEVELS = ['distracted', 'neutral', 'focused']
    
    def __init__(self):
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        self.eye_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_eye.xml'
        )
        logger.info("AttentionDetector initialized")
    
    def decode_base64_image(self, frame_data: str) -> Optional[np.ndarray]:
        """Decode base64 image data to OpenCV format"""
        try:
            # Remove data URL prefix if present
            if ',' in frame_data:
                frame_data = frame_data.split(',')[1]
            
            # Decode base64
            image_data = base64.b64decode(frame_data)
            image = Image.open(io.BytesIO(image_data))
            
            # Convert to OpenCV format
            frame = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
            return frame
        except Exception as e:
            logger.error(f"Error decoding image: {e}")
            return None
    
    def detect_eyes(self, frame: np.ndarray, faces: list) -> int:
        """Detect eyes in detected faces"""
        eye_count = 0
        try:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            for (x, y, w, h) in faces:
                roi_gray = gray[y:y+h, x:x+w]
                eyes = self.eye_cascade.detectMultiScale(
                    roi_gray,
                    scaleFactor=1.1,
                    minNeighbors=5,
                    minSize=(15, 15)
                )
                eye_count += len(eyes)
        except Exception as e:
            logger.error(f"Error detecting eyes: {e}")
        
        return eye_count
    
    def predict_attention(self, frame: np.ndarray) -> Dict:
        """Predict attention level from frame based on eye detection"""
        result = {
            'face_detected': False,
            'attention_level': 'neutral',
            'confidence': 0.0,
            'eye_gaze_x': 0.5,
            'eye_gaze_y': 0.5,
            'head_pose_yaw': 0.0,
            'head_pose_pitch': 0.0,
            'eye_count': 0
        }
        
        if frame is None:
            return result
        
        try:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = self.face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=(30, 30)
            )
            
            if len(faces) == 0:
                logger.debug("No faces detected for attention analysis")
                return result
            
            result['face_detected'] = True
            
            # Detect eyes
            eye_count = self.detect_eyes(frame, faces)
            result['eye_count'] = eye_count
            
            # Determine attention level based on eye detection
            if eye_count >= 2:
                result['attention_level'] = 'focused'
                result['confidence'] = 0.85
            elif eye_count == 1:
                result['attention_level'] = 'neutral'
                result['confidence'] = 0.65
            else:
                result['attention_level'] = 'distracted'
                result['confidence'] = 0.70
            
            # Estimate gaze position from face center
            face_x, face_y, face_w, face_h = faces[0]
            result['eye_gaze_x'] = round((face_x + face_w / 2.0) / frame.shape[1], 3)
            result['eye_gaze_y'] = round((face_y + face_h / 2.0) / frame.shape[0], 3)
            
            logger.info(f"Attention detected: {result['attention_level']} ({result['confidence']:.1%})")
            
        except Exception as e:
            logger.error(f"Error in attention prediction: {e}")
        
        return result


# Global detector instances
_emotion_detector = None
_attention_detector = None


def get_emotion_detector() -> EmotionDetector:
    """Get or create emotion detector instance"""
    global _emotion_detector
    if _emotion_detector is None:
        _emotion_detector = EmotionDetector()
        logger.info("Emotion detector instance created")
    return _emotion_detector


def get_attention_detector() -> AttentionDetector:
    """Get or create attention detector instance"""
    global _attention_detector
    if _attention_detector is None:
        _attention_detector = AttentionDetector()
        logger.info("Attention detector instance created")
    return _attention_detector
