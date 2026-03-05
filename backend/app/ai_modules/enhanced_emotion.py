"""Enhanced emotion detection with real-time processing"""
import cv2
import numpy as np
from typing import Dict, Tuple, Optional
import base64
from io import BytesIO
from PIL import Image

try:
    import mediapipe as mp
except ImportError:
    mp = None

try:
    from deepface import DeepFace
except ImportError:
    DeepFace = None

class EnhancedEmotionDetector:
    """
    Enhanced emotion detector using DeepFace and MediaPipe
    Provides accurate real-time emotion detection
    """
    
    def __init__(self):
        self.emotions = ['angry', 'disgust', 'fear', 'happy', 'sad', 'surprise', 'neutral']
        
        # Initialize MediaPipe Face Detection
        if mp:
            self.mp_face_detection = mp.solutions.face_detection
            self.face_detection = self.mp_face_detection.FaceDetection(
                model_selection=1,
                min_detection_confidence=0.5
            )
        else:
            self.face_detection = None
        
        # Use DeepFace if available
        self.use_deepface = DeepFace is not None
    
    def detect_emotion(self, frame_data: str, child_id: int) -> Dict:
        """
        Detect emotion from base64 encoded frame
        Returns emotion, confidence, and face coordinates
        """
        try:
            # Decode base64 image
            if ',' in frame_data:
                frame_data = frame_data.split(',')[1]
            
            image_bytes = base64.b64decode(frame_data)
            image = Image.open(BytesIO(image_bytes))
            frame = np.array(image)
            
            # Convert RGB to BGR for OpenCV
            if len(frame.shape) == 3 and frame.shape[2] == 3:
                frame = cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)
            
            # Detect face and emotion
            if self.use_deepface:
                result = self._detect_with_deepface(frame)
            else:
                result = self._detect_with_mediapipe(frame)
            
            return result
            
        except Exception as e:
            return {
                "emotion": "neutral",
                "confidence": 0.0,
                "face_detected": False,
                "error": str(e)
            }
    
    def _detect_with_deepface(self, frame: np.ndarray) -> Dict:
        """Use DeepFace for accurate emotion detection"""
        try:
            # Analyze face
            analysis = DeepFace.analyze(
                frame,
                actions=['emotion'],
                enforce_detection=False,
                detector_backend='opencv'
            )
            
            if isinstance(analysis, list):
                analysis = analysis[0]
            
            emotion = analysis['dominant_emotion']
            confidence = analysis['emotion'][emotion] / 100.0
            
            return {
                "emotion": emotion,
                "confidence": confidence,
                "face_detected": True,
                "face_coordinates": analysis.get('region', {})
            }
            
        except Exception as e:
            return {
                "emotion": "neutral",
                "confidence": 0.0,
                "face_detected": False,
                "error": str(e)
            }
    
    def _detect_with_mediapipe(self, frame: np.ndarray) -> Dict:
        """Fallback to MediaPipe face detection"""
        if not self.face_detection:
            return {
                "emotion": "neutral",
                "confidence": 0.5,
                "face_detected": False
            }
        
        try:
            # Convert to RGB
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = self.face_detection.process(rgb_frame)
            
            if results.detections:
                detection = results.detections[0]
                confidence = detection.score[0]
                
                # Simple rule-based emotion (fallback)
                emotion = self._estimate_emotion_from_brightness(frame)
                
                return {
                    "emotion": emotion,
                    "confidence": confidence,
                    "face_detected": True
                }
            else:
                return {
                    "emotion": "neutral",
                    "confidence": 0.0,
                    "face_detected": False
                }
                
        except Exception as e:
            return {
                "emotion": "neutral",
                "confidence": 0.0,
                "face_detected": False,
                "error": str(e)
            }
    
    def _estimate_emotion_from_brightness(self, frame: np.ndarray) -> str:
        """Simple brightness-based emotion estimation (fallback)"""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        brightness = np.mean(gray)
        
        # Very simple heuristic
        if brightness > 150:
            return "happy"
        elif brightness < 80:
            return "sad"
        else:
            return "neutral"

_enhanced_detector = None

def get_enhanced_emotion_detector() -> EnhancedEmotionDetector:
    """Get enhanced emotion detector singleton"""
    global _enhanced_detector
    if _enhanced_detector is None:
        _enhanced_detector = EnhancedEmotionDetector()
    return _enhanced_detector
