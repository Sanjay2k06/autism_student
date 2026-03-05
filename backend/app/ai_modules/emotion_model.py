import numpy as np
import cv2
from typing import Tuple, Dict, Optional
import base64
from io import BytesIO
from PIL import Image
import os
import logging
from collections import deque

logger = logging.getLogger(__name__)

# Suppress TensorFlow warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

# Try to import DeepFace
try:
    from deepface import DeepFace
    DEEPFACE_AVAILABLE = True
    logger.info("DeepFace imported successfully for emotion detection")
except ImportError:
    DEEPFACE_AVAILABLE = False
    logger.warning("DeepFace not available - using fallback emotion detection")

try:
    import tensorflow as tf
except ImportError:
    tf = None

class EmotionDetector:
    """
    Emotion detection model using DeepFace + OpenCV hybrid approach
    Detects emotions: Happy, Sad, Angry, Neutral, Confused, Surprised
    Optimized for high accuracy with temporal smoothing
    """
    
    def __init__(self, model_path: Optional[str] = None):
        """Initialize emotion detector"""
        self.emotions = ['Happy', 'Sad', 'Angry', 'Neutral', 'Confused', 'Surprised']
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        self.profile_face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_profileface.xml'
        )
        self.smile_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_smile.xml'
        )
        self.eye_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_eye.xml'
        )
        
        # Temporal smoothing for emotion predictions
        self.emotion_history = deque(maxlen=3)
        self.confidence_history = deque(maxlen=3)
        
        self.model = None
    
    def preprocess_frame(self, frame: np.ndarray) -> np.ndarray:
        """Enhance frame quality for better detection"""
        # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
        lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB)
        l_channel, a, b = cv2.split(lab)
        
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        l_channel = clahe.apply(l_channel)
        
        enhanced = cv2.merge([l_channel, a, b])
        enhanced = cv2.cvtColor(enhanced, cv2.COLOR_LAB2BGR)
        
        return enhanced
    
    def detect_faces(self, frame: np.ndarray) -> list:
        """Detect faces in frame with improved parameters"""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        
        # Apply histogram equalization for better face detection
        gray = cv2.equalizeHist(gray)
        
        frontal = self.face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.05,  # Improved: more sensitive
            minNeighbors=4,    # Improved: lowered threshold
            minSize=(50, 50)   # Improved: better minimum size
        )
        profile = self.profile_face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.05,
            minNeighbors=4,
            minSize=(50, 50)
        )

        if len(frontal) > 0:
            return frontal
        if len(profile) > 0:
            return profile
        return []
    
    def preprocess_face(self, face_region: np.ndarray) -> np.ndarray:
        """Preprocess face region for model input"""
        # Resize to model input size
        resized = cv2.resize(face_region, (48, 48))
        
        # Convert to grayscale if needed
        if len(resized.shape) == 3:
            resized = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
        
        # Apply histogram equalization for better feature extraction
        resized = cv2.equalizeHist(resized.astype(np.uint8))
        
        # Normalize
        normalized = resized.astype('float32') / 255.0
        normalized = np.expand_dims(normalized, axis=0)
        normalized = np.expand_dims(normalized, axis=-1)
        
        return normalized
    
    def smooth_emotion(self, emotion: str, confidence: float) -> Tuple[str, float]:
        """Apply temporal smoothing to emotion predictions"""
        self.emotion_history.append(emotion)
        self.confidence_history.append(confidence)
        
        if len(self.emotion_history) < 2:
            return emotion, confidence
        
        # If last predictions consistent, boost confidence
        if all(e == emotion for e in list(self.emotion_history)[-2:]):
            confidence = min(1.0, confidence * 1.15)  # Boost consistent predictions
        
        # Average confidence over window
        avg_confidence = np.mean(list(self.confidence_history))
        
        return emotion, avg_confidence
    
    def predict_emotion(self, frame: np.ndarray) -> Dict[str, any]:
        """
        Predict emotion from frame using DeepFace with preprocessing
        Falls back to enhanced heuristic detection if DeepFace unavailable
        """
        if frame is None:
            return {
                'emotion': 'neutral',
                'confidence': 0.0,
                'face_detected': False,
                'num_faces': 0
            }
        
        # Preprocess frame for better detection
        enhanced_frame = self.preprocess_frame(frame)
        
        # Try DeepFace first
        if DEEPFACE_AVAILABLE:
            try:
                # Use DeepFace.analyze for emotion detection
                analysis = DeepFace.analyze(
                    enhanced_frame,
                    actions=['emotion'],
                    enforce_detection=False,
                    silent=True
                )
                
                if analysis and len(analysis) > 0:
                    face_data = analysis[0]
                    emotions_dict = face_data.get('emotion', {})
                    
                    if emotions_dict:
                        # DeepFace returns: angry, disgust, fear, happy, sad, surprise, neutral
                        # Map to our system: Happy, Sad, Angry, Neutral, Confused, Surprised
                        
                        emotion_mapping = {
                            'happy': 'happy',
                            'sad': 'sad',
                            'angry': 'angry',
                            'neutral': 'neutral',
                            'surprise': 'surprised',
                            'fear': 'confused',
                            'disgust': 'confused'
                        }
                        
                        # Find dominant emotion
                        dominant_emotion = max(emotions_dict.items(), key=lambda x: x[1])
                        deepface_emotion = dominant_emotion[0].lower()
                        emotion_score = dominant_emotion[1]
                        
                        # Map emotion
                        emotion_name = emotion_mapping.get(deepface_emotion, deepface_emotion)
                        
                        # Normalize confidence (DeepFace returns 0-100)
                        confidence = min(emotion_score / 100.0, 1.0)
                        
                        # Improved confidence calibration
                        if confidence < 0.25:
                            emotion_name = 'neutral'
                            confidence = 0.4
                        elif confidence < 0.4:
                            # Low confidence - boost neutral instead
                            emotion_name = 'neutral'
                            confidence = 0.55
                        
                        # Emotion-specific confidence gates (improved thresholds)
                        if emotion_name == 'happy' and confidence < 0.50:
                            emotion_name = 'neutral'
                            confidence = 0.55
                        elif emotion_name == 'sad' and confidence < 0.45:
                            emotion_name = 'neutral'
                            confidence = 0.55
                        elif emotion_name == 'angry' and confidence < 0.50:
                            emotion_name = 'neutral'
                            confidence = 0.55
                        
                        # Apply temporal smoothing
                        emotion_name, confidence = self.smooth_emotion(emotion_name, confidence)
                        
                        logger.info(f"DeepFace: {deepface_emotion} -> {emotion_name} ({confidence:.1%})")
                        return {
                            'emotion': emotion_name,
                            'confidence': confidence,
                            'face_detected': True,
                            'num_faces': len(analysis),
                            'emotions': emotions_dict
                        }
            except Exception as e:
                logger.warning(f"DeepFace analysis failed: {e}. Using fallback.")
        
        # Fallback: Enhanced OpenCV + multi-signal detection
        faces = self.detect_faces(enhanced_frame)
        
        if len(faces) == 0:
            return {
                'emotion': 'neutral',
                'confidence': 0.0,
                'face_detected': False,
                'num_faces': 0
            }
        
        # Process first detected face with enhanced signals
        (x, y, w, h) = faces[0]
        face_region = enhanced_frame[y:y+h, x:x+w]
        gray_face = cv2.cvtColor(face_region, cv2.COLOR_BGR2GRAY)

        signals = {}
        
        # Signal 1: Smile detection
        lower_half = gray_face[gray_face.shape[0] // 2:, :]
        smiles = self.smile_cascade.detectMultiScale(
            lower_half,
            scaleFactor=1.5,  # Improved sensitivity
            minNeighbors=15,  # Improved threshold
            minSize=(20, 20)
        )
        signals['smile'] = len(smiles) > 0
        
        # Signal 2: Mouth vs eye brightness
        mouth_brightness = float(np.mean(lower_half))
        eye_region = gray_face[:gray_face.shape[0] // 2, :]
        eye_brightness = float(np.mean(eye_region))
        signals['mouth_bright'] = mouth_brightness > eye_brightness * 1.05
        
        # Signal 3: Eye detection (face is well-aligned)
        eyes = self.eye_cascade.detectMultiScale(eye_region, scaleFactor=1.1, minNeighbors=5, minSize=(15, 15))
        signals['eyes_detected'] = len(eyes) >= 2
        
        # Signal 4: Face darkness level (angry/sad usually darker)
        overall_brightness = float(np.mean(gray_face))
        signals['dark_face'] = overall_brightness < 80
        
        # Decision logic with multiple signals
        happiness_score = (
            (0.4 * signals['smile']) +
            (0.3 * signals['mouth_bright']) +
            (0.2 * signals['eyes_detected']) +
            (0.1 * (not signals['dark_face']))
        )
        
        if happiness_score > 0.5:
            emotion = 'happy'
            confidence = min(0.95, 0.60 + (happiness_score * 0.35))
        elif signals['dark_face']:
            emotion = 'sad'
            confidence = 0.65
        else:
            emotion = 'neutral'
            confidence = 0.70 if signals['eyes_detected'] else 0.50
        
        # Apply temporal smoothing
        emotion, confidence = self.smooth_emotion(emotion, confidence)
        
        logger.info(f"Fallback detection: {emotion} ({confidence:.1%}) signals={signals}")
        return {
            'emotion': emotion,
            'confidence': confidence,
            'face_detected': True,
            'num_faces': len(faces),
            'face_coordinates': {'x': int(x), 'y': int(y), 'w': int(w), 'h': int(h)}
        }
    
    def decode_base64_image(self, base64_str: str) -> np.ndarray:
        """Decode base64 image string to numpy array"""
        img_data = base64.b64decode(base64_str)
        img = Image.open(BytesIO(img_data))
        rgb = np.array(img.convert('RGB'))
        return cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)

# Global detector instance
emotion_detector = None

def get_emotion_detector():
    """Get or create emotion detector instance"""
    global emotion_detector
    if emotion_detector is None:
        emotion_detector = EmotionDetector()
    return emotion_detector
