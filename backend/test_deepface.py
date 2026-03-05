#!/usr/bin/env python
"""Test DeepFace emotion detection integration"""
import sys
sys.path.insert(0, '.')

from app.ai_modules import get_emotion_detector
import cv2
import numpy as np
import os

# Suppress TensorFlow warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

print("=" * 60)
print("Testing DeepFace Emotion Detection Integration")
print("=" * 60)
print()

print("Initializing detector from app.ai_modules...")
detector = get_emotion_detector()
print("✓ Detector initialized")
print()

# Create a simple test frame (200x200 white image - no face)
test_frame = np.ones((200, 200, 3), dtype=np.uint8) * 255

print("Test 1: Empty frame (no face)")
print("-" * 40)
result = detector.predict_emotion(test_frame)
print(f"Face detected:  {result['face_detected']}")
print(f"Emotion:        {result['emotion']}")
print(f"Confidence:     {result['confidence']}")
print(f"Num faces:      {result['num_faces']}")
print()

print("✓ DeepFace emotion detector initialized successfully!")
print("✓ Ready to process frames with DeepFace models")
print()
print("=" * 60)
