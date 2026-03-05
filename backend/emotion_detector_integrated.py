"""
Real-time Emotion Detection with Backend Integration
Sends detected emotions to the backend API for therapist tracking
"""

import cv2
from deepface import DeepFace
import time
import requests
import json
from datetime import datetime

# Configuration
BACKEND_URL = "http://127.0.0.1:8000"
STUDENT_ID = 1  # Change this to the actual student ID
SESSION_ID = None  # Will be created on first detection

# Camera setup
cap = cv2.VideoCapture(0)

if not cap.isOpened():
    print("❌ Error: Cannot open camera")
    exit()

print("✅ Camera started | Press Q to quit")
print(f"👤 Student ID: {STUDENT_ID}")
print(f"🔗 Backend: {BACKEND_URL}")

# Stats tracking
emotion_count = 0
last_save_time = 0
SAVE_INTERVAL = 3  # Save every 3 seconds

# Create new session
def create_session():
    """Create a new emotion tracking session"""
    try:
        response = requests.post(
            f"{BACKEND_URL}/api/emotion/session/start",
            json={"student_id": STUDENT_ID}
        )
        if response.status_code == 200:
            data = response.json()
            return data.get("session_id")
    except Exception as e:
        print(f"⚠️  Could not create session: {e}")
    return None

# Save emotion to backend
def save_emotion_to_backend(emotion, confidence):
    """Send detected emotion to backend API"""
    try:
        payload = {
            "student_id": STUDENT_ID,
            "session_id": SESSION_ID,
            "emotion": emotion,
            "confidence": float(confidence),
            "timestamp": datetime.utcnow().isoformat()
        }
        
        response = requests.post(
            f"{BACKEND_URL}/api/emotion/save",
            json=payload,
            timeout=2
        )
        
        if response.status_code == 200:
            return True
        else:
            print(f"⚠️  Save failed: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"⚠️  Network error: {e}")
        return False

# Initialize session
SESSION_ID = create_session()
if SESSION_ID:
    print(f"✅ Session created: {SESSION_ID}")
else:
    print("⚠️  Running without session (offline mode)")

# Main loop
while True:
    ret, frame = cap.read()
    
    if not ret:
        print("❌ Failed to grab frame")
        break
    
    # Flip frame for mirror effect
    frame = cv2.flip(frame, 1)
    
    try:
        # Detect emotion using DeepFace
        result = DeepFace.analyze(
            frame,
            actions=['emotion'],
            enforce_detection=False,
            silent=True
        )
        
        # Extract emotion data
        emotion_data = result[0]
        dominant_emotion = emotion_data['dominant_emotion']
        confidence = emotion_data['emotion'][dominant_emotion]
        
        # Display emotion on frame
        cv2.putText(
            frame,
            f"{dominant_emotion.upper()} ({confidence:.1f}%)",
            (20, 50),
            cv2.FONT_HERSHEY_SIMPLEX,
            1.2,
            (0, 255, 0),
            3
        )
        
        # Display confidence bar
        bar_width = int((confidence / 100) * 300)
        cv2.rectangle(frame, (20, 80), (20 + bar_width, 100), (0, 255, 0), -1)
        cv2.rectangle(frame, (20, 80), (320, 100), (255, 255, 255), 2)
        
        # Display stats
        cv2.putText(
            frame,
            f"Saved: {emotion_count}",
            (20, 140),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (255, 255, 255),
            2
        )
        
        if SESSION_ID:
            cv2.putText(
                frame,
                f"Session: {SESSION_ID}",
                (20, 170),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (255, 255, 255),
                2
            )
        
        # Save to backend every SAVE_INTERVAL seconds
        current_time = time.time()
        if current_time - last_save_time >= SAVE_INTERVAL:
            if save_emotion_to_backend(dominant_emotion, confidence):
                emotion_count += 1
                print(f"✅ [{emotion_count}] {dominant_emotion} ({confidence:.1f}%) saved to backend")
            last_save_time = current_time
        
    except Exception as e:
        # If detection fails, show error
        cv2.putText(
            frame,
            "No face detected",
            (20, 50),
            cv2.FONT_HERSHEY_SIMPLEX,
            1.0,
            (0, 0, 255),
            2
        )
    
    # Show frame
    cv2.imshow("Autism Student - Emotion Tracking", frame)
    
    # Exit on 'q' key
    if cv2.waitKey(1) & 0xFF == ord('q'):
        print("\n👋 Stopping emotion detector...")
        break

# Cleanup
cap.release()
cv2.destroyAllWindows()

print(f"\n📊 Summary:")
print(f"   Total emotions saved: {emotion_count}")
print(f"   View results at: {BACKEND_URL}/therapist")
