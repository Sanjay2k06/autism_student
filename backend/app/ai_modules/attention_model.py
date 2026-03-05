import numpy as np
import cv2
from typing import Dict, Tuple, Optional
import base64
from io import BytesIO
from PIL import Image

class AttentionDetector:
    """
    Attention/Eye tracking model using facial landmarks
    Detects: Focused, Distracted, Looking Away, Fatigued
    """
    
    def __init__(self):
        """Initialize attention detector"""
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        self.eye_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_eye.xml'
        )
        
        # In production, use dlib or MediaPipe for better landmark detection
        # from mediapipe import solutions
        # self.face_mesh = solutions.face_mesh.FaceMesh()
    
    def detect_eyes(self, frame: np.ndarray) -> Tuple[list, np.ndarray]:
        """Detect eyes in frame"""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
        
        eyes = []
        if len(faces) > 0:
            for (x, y, w, h) in faces:
                roi_gray = gray[y:y+h, x:x+w]
                roi_color = frame[y:y+h, x:x+w]
                detected_eyes = self.eye_cascade.detectMultiScale(roi_gray)
                eyes = detected_eyes
        
        return eyes, faces
    
    def calculate_eye_aspect_ratio(self, eye_points: np.ndarray) -> float:
        """Calculate eye aspect ratio (for fatigue detection)"""
        # Distance between vertical eye landmarks
        A = np.linalg.norm(eye_points[1] - eye_points[5])
        B = np.linalg.norm(eye_points[2] - eye_points[4])
        C = np.linalg.norm(eye_points[0] - eye_points[3])
        
        ear = (A + B) / (2.0 * C)
        return ear
    
    def estimate_head_pose(self, frame: np.ndarray, face_region: Tuple) -> Dict[str, float]:
        """
        Estimate head pose (yaw, pitch, roll)
        Returns angles in degrees
        """
        (x, y, w, h) = face_region
        
        # Mock head pose estimation
        # In production, use cv2.solvePnP with face landmarks
        head_pose = {
            'yaw': np.random.uniform(-30, 30),    # Left-Right
            'pitch': np.random.uniform(-20, 20),  # Up-Down
            'roll': np.random.uniform(-15, 15)    # Tilt
        }
        
        return head_pose
    
    def predict_attention(self, frame: np.ndarray) -> Dict[str, any]:
        """
        Predict attention level from frame
        """
        eyes, faces = self.detect_eyes(frame)
        
        if len(faces) == 0:
            return {
                'attention_level': 'looking_away',
                'eye_gaze_x': 0.0,
                'eye_gaze_y': 0.0,
                'head_pose_yaw': 0.0,
                'head_pose_pitch': 0.0,
                'head_pose_roll': 0.0,
                'confidence': 0.0,
                'face_detected': False
            }
        
        face_region = faces[0]
        head_pose = self.estimate_head_pose(frame, face_region)
        
        # Determine attention level based on pose
        yaw = head_pose['yaw']
        pitch = head_pose['pitch']
        
        if abs(yaw) > 25 or abs(pitch) > 20:
            attention_level = 'looking_away'
            confidence = 0.8
        elif len(eyes) == 0:
            attention_level = 'fatigued'
            confidence = 0.7
        elif abs(yaw) > 15 or abs(pitch) > 10:
            attention_level = 'distracted'
            confidence = 0.75
        else:
            attention_level = 'focused'
            confidence = 0.9
        
        # Estimate gaze point
        face_width = face_region[2]
        face_height = face_region[3]
        eye_gaze_x = 0.5 + (yaw / 90.0) * 0.5
        eye_gaze_y = 0.5 + (pitch / 60.0) * 0.5
        
        return {
            'attention_level': attention_level,
            'eye_gaze_x': float(np.clip(eye_gaze_x, 0, 1)),
            'eye_gaze_y': float(np.clip(eye_gaze_y, 0, 1)),
            'head_pose_yaw': float(yaw),
            'head_pose_pitch': float(pitch),
            'head_pose_roll': float(head_pose['roll']),
            'confidence': confidence,
            'face_detected': True,
            'eyes_detected': len(eyes) > 0
        }
    
    def decode_base64_image(self, base64_str: str) -> np.ndarray:
        """Decode base64 image string to numpy array"""
        img_data = base64.b64decode(base64_str)
        img = Image.open(BytesIO(img_data))
        return np.array(img)

# Global detector instance
attention_detector = None

def get_attention_detector():
    """Get or create attention detector instance"""
    global attention_detector
    if attention_detector is None:
        attention_detector = AttentionDetector()
    return attention_detector
