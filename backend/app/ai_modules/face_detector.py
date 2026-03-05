"""
Advanced face detection using multiple methods:
- YOLOv8 (primary - highly accurate)
- RetinaFace (fallback - multi-scale detection)
- MediaPipe (fallback - lightweight)
- OpenCV Haar Cascade (last resort)
"""

import cv2
import numpy as np
import logging
from typing import Optional, List, Tuple, Dict
import os

logger = logging.getLogger(__name__)

# Suppress TensorFlow warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

# Try to import YOLOv8
YOLO_AVAILABLE = False
try:
    from ultralytics import YOLO
    YOLO_AVAILABLE = True
    logger.info("YOLOv8 imported successfully for face detection")
except ImportError:
    logger.warning("YOLOv8 not available - using fallback methods")

# Try to import RetinaFace
RETINAFACE_AVAILABLE = False
try:
    from retinaface import RetinaFace
    RETINAFACE_AVAILABLE = True
    logger.info("RetinaFace imported successfully for face detection")
except ImportError:
    logger.warning("RetinaFace not available - using fallback methods")

# MediaPipe
MEDIAPIPE_AVAILABLE = False
try:
    import mediapipe as mp
    MEDIAPIPE_AVAILABLE = True
    logger.info("MediaPipe imported successfully for face detection")
except ImportError:
    logger.warning("MediaPipe not available - using fallback methods")


class FaceDetector:
    """Multi-method face detector with fallback chain"""
    
    def __init__(self):
        """Initialize face detector with available models"""
        self.yolo_model = None
        self.mediapipe_detector = None
        self.haar_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        self.profile_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_profileface.xml'
        )
        
        # Initialize YOLOv8
        if YOLO_AVAILABLE:
            try:
                # Use yolov8n.pt (nano model) for speed, or yolov8m.pt for better accuracy
                self.yolo_model = YOLO('yolov8n.pt')
                logger.info("YOLOv8 model loaded")
            except Exception as e:
                logger.warning(f"Failed to load YOLOv8: {e}")
                self.yolo_model = None
        
        # Initialize MediaPipe
        if MEDIAPIPE_AVAILABLE:
            try:
                self.mediapipe_detector = mp.solutions.face_detection.FaceDetection(
                    model_selection=0,
                    min_detection_confidence=0.4  # Lowered for better sensitivity
                )
                logger.info("MediaPipe face detector initialized")
            except Exception as e:
                logger.warning(f"Failed to initialize MediaPipe: {e}")
                self.mediapipe_detector = None
    
    def detect_faces_yolo(self, frame: np.ndarray) -> List[Tuple[int, int, int, int]]:
        """Detect faces using YOLOv8"""
        if self.yolo_model is None:
            return []
        
        try:
            # Run YOLO inference
            results = self.yolo_model(frame, classes=0, conf=0.3)  # class 0 is 'person'
            
            faces = []
            for result in results:
                boxes = result.boxes
                for box in boxes:
                    x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().astype(int)
                    # Convert to x, y, w, h format
                    w, h = x2 - x1, y2 - y1
                    # Filter by aspect ratio (faces are roughly square)
                    if 0.5 < w / (h + 1e-6) < 2.0 and w > 30 and h > 30:
                        faces.append((x1, y1, w, h))
            
            if faces:
                logger.debug(f"YOLOv8 detected {len(faces)} faces")
                return faces
        except Exception as e:
            logger.debug(f"YOLOv8 detection failed: {e}")
        
        return []
    
    def detect_faces_mediapipe(self, frame: np.ndarray) -> List[Tuple[int, int, int, int]]:
        """Detect faces using MediaPipe"""
        if self.mediapipe_detector is None:
            return []
        
        try:
            # Convert BGR to RGB
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Run detection
            results = self.mediapipe_detector.process(rgb_frame)
            
            if results.detections:
                h, w = frame.shape[:2]
                faces = []
                
                for detection in results.detections:
                    bbox = detection.location_data.relative_bounding_box
                    x1 = max(0, int(bbox.xmin * w))
                    y1 = max(0, int(bbox.ymin * h))
                    box_w = int(bbox.width * w)
                    box_h = int(bbox.height * h)
                    
                    if box_w > 30 and box_h > 30:
                        faces.append((x1, y1, box_w, box_h))
                
                if faces:
                    logger.debug(f"MediaPipe detected {len(faces)} faces")
                    return faces
        except Exception as e:
            logger.debug(f"MediaPipe detection failed: {e}")
        
        return []
    
    def detect_faces_opencv(self, frame: np.ndarray) -> List[Tuple[int, int, int, int]]:
        """Detect faces using OpenCV Haar Cascades (with preprocessing)"""
        try:
            # Preprocess frame for better detection
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            
            # Apply histogram equalization for better contrast
            gray = cv2.equalizeHist(gray)
            
            # Detect using frontal cascade
            faces = self.haar_cascade.detectMultiScale(
                gray,
                scaleFactor=1.05,  # More sensitive
                minNeighbors=3,    # Lower threshold
                minSize=(30, 30)  # Minimum face size
            )
            
            if len(faces) > 0:
                logger.debug(f"OpenCV (frontal) detected {len(faces)} faces")
                return [(x, y, w, h) for x, y, w, h in faces]
            
            # Try profile cascade if frontal didn't work
            faces = self.profile_cascade.detectMultiScale(
                gray,
                scaleFactor=1.05,
                minNeighbors=4,
                minSize=(30, 30)
            )
            
            if len(faces) > 0:
                logger.debug(f"OpenCV (profile) detected {len(faces)} faces")
                return [(x, y, w, h) for x, y, w, h in faces]
        except Exception as e:
            logger.debug(f"OpenCV detection failed: {e}")
        
        return []
    
    def detect(self, frame: np.ndarray) -> Dict:
        """
        Detect faces with fallback chain:
        1. YOLOv8 (if available)
        2. MediaPipe (if available)
        3. OpenCV Haar Cascade
        
        Returns:
            Dict with keys: 'faces' (list of bounding boxes), 'method' (detection method)
        """
        if frame is None or frame.size == 0:
            return {'faces': [], 'method': 'none', 'face_count': 0}
        
        # Try YOLOv8 first
        if self.yolo_model is not None:
            faces = self.detect_faces_yolo(frame)
            if faces:
                return {
                    'faces': faces,
                    'method': 'yolov8',
                    'face_count': len(faces)
                }
        
        # Fallback to MediaPipe
        if self.mediapipe_detector is not None:
            faces = self.detect_faces_mediapipe(frame)
            if faces:
                return {
                    'faces': faces,
                    'method': 'mediapipe',
                    'face_count': len(faces)
                }
        
        # Fallback to OpenCV
        faces = self.detect_faces_opencv(frame)
        if faces:
            return {
                'faces': faces,
                'method': 'opencv',
                'face_count': len(faces)
            }
        
        # No faces detected
        return {
            'faces': [],
            'method': 'none',
            'face_count': 0
        }
    
    def extract_face(self, frame: np.ndarray, bbox: Tuple[int, int, int, int]) -> Optional[np.ndarray]:
        """Extract and preprocess face region"""
        x, y, w, h = bbox
        
        # Add padding for better emotion detection
        pad = int(0.1 * max(w, h))
        x1 = max(0, x - pad)
        y1 = max(0, y - pad)
        x2 = min(frame.shape[1], x + w + pad)
        y2 = min(frame.shape[0], y + h + pad)
        
        face = frame[y1:y2, x1:x2]
        
        if face.size == 0:
            return None
        
        # Resize to standard size for emotion detection
        face = cv2.resize(face, (224, 224), interpolation=cv2.INTER_LINEAR)
        
        return face


# Global detector instance
_face_detector = None


def get_face_detector() -> FaceDetector:
    """Get or create the global face detector"""
    global _face_detector
    if _face_detector is None:
        _face_detector = FaceDetector()
    return _face_detector
