#!/usr/bin/env python
"""Simple runner to test the `EmotionDetector` from `ai_modules.py`.

Usage:
  - Activate your backend venv
  - Run: python backend/scripts/run_emotion_detector.py

The script opens the default webcam, prints detected emotions with confidence,
optionally plays a mapped music file when emotion changes, and can save logs
to Firestore if `FIREBASE_ENABLED=1` and credentials are available.
"""
import os
import time
from collections import deque
import cv2
import pygame

from app.ai_modules import EmotionDetector

# Optional Firebase
FIREBASE_ENABLED = os.environ.get("FIREBASE_ENABLED", "0") == "1"
try:
    if FIREBASE_ENABLED:
        import firebase_admin
        from firebase_admin import credentials, firestore
        cred_path = os.environ.get("FIREBASE_CRED", "firebase_key.json")
        if os.path.exists(cred_path):
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
            db = firestore.client()
        else:
            print("Firestore credential not found; disabling Firebase logging")
            FIREBASE_ENABLED = False
except Exception as e:
    print("Firebase init failed (continuing without):", e)
    FIREBASE_ENABLED = False

# Audio init (optional)
pygame.mixer.init()

# Map emotions to audio files (update paths as needed)
MUSIC_MAP = {
    "happy": os.path.join(os.path.dirname(__file__), "..", "..", "music", "happy.mp3"),
    "sad": os.path.join(os.path.dirname(__file__), "..", "..", "music", "sad.mp3"),
    "angry": os.path.join(os.path.dirname(__file__), "..", "..", "music", "angry.mp3"),
    "neutral": os.path.join(os.path.dirname(__file__), "..", "..", "music", "neutral.mp3"),
}

def play_for_emotion(emotion: str):
    path = MUSIC_MAP.get(emotion)
    if path and os.path.exists(path):
        try:
            if pygame.mixer.music.get_busy():
                pygame.mixer.music.stop()
            pygame.mixer.music.load(path)
            pygame.mixer.music.play(-1)
        except Exception as e:
            print("Audio play error:", e)


def main():
    detector = EmotionDetector()
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("Could not open webcam")
        return

    print("Starting detector — press Q to quit")
    history = deque(maxlen=5)
    last_saved_time = 0
    last_emotion = None

    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                break

            info = detector.predict_emotion(frame)
            emotion = info.get("emotion", "neutral")
            confidence = info.get("confidence", 0.0)
            face_detected = info.get("face_detected", False)

            # smoothing by majority
            history.append(emotion)
            smoothed = max(set(history), key=history.count)

            # Print status on console
            print(f"Emotion: {emotion} (smoothed: {smoothed}) confidence={confidence} face_detected={face_detected}")

            # Visualize
            display = frame.copy()
            cv2.putText(display, f"{smoothed} {confidence:.2f}", (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0,255,0), 2)
            cv2.imshow("EmotionDetector", display)

            # Play music if changed
            if smoothed != last_emotion:
                last_emotion = smoothed
                play_for_emotion(smoothed)

            # Save to Firestore and local image every 30s
            now = time.time()
            if now - last_saved_time >= 30 and face_detected:
                last_saved_time = now
                timestamp = int(now)
                img_path = os.path.join(os.path.dirname(__file__), "..", "..", "local_faces", f"{timestamp}.jpg")
                os.makedirs(os.path.dirname(img_path), exist_ok=True)
                # Save a copy
                cv2.imwrite(img_path, frame)
                print("Saved face image:", img_path)
                if FIREBASE_ENABLED:
                    try:
                        db.collection("emotion_logs").add({"emotion": smoothed, "time": timestamp})
                    except Exception as e:
                        print("Failed to save to firestore:", e)

            if cv2.waitKey(1) & 0xFF == ord("q"):
                break

    finally:
        cap.release()
        pygame.mixer.music.stop()
        pygame.mixer.quit()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
