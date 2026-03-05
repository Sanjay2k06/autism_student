from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Optional
from datetime import datetime, timedelta
from collections import Counter, defaultdict, deque
import threading
import base64
import logging
import importlib
import cv2
import numpy as np
from app.database.schemas import EmotionLog, AttentionLog, LearningSession, Child
from app.database.schemas import EmotionType, AttentionLevel
from app.ai_modules import get_emotion_detector, get_attention_detector, get_behavior_engine
from app.ai_modules.face_detector import get_face_detector

class EmotionService:
    """Service for emotion detection and management"""

    _frame_window = 5
    _session_emotion_history: Dict[int, deque] = defaultdict(lambda: deque(maxlen=5))
    _lock = threading.Lock()
    _mediapipe_face_detector = None
    _deepface = None
    _opencv_face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    _advanced_face_detector = None

    @staticmethod
    def _get_deepface():
        if EmotionService._deepface is not None:
            return EmotionService._deepface
        try:
            module = importlib.import_module("deepface")
            EmotionService._deepface = getattr(module, "DeepFace", None)
            return EmotionService._deepface
        except Exception:
            return None

    @staticmethod
    def _get_advanced_face_detector():
        """Get the advanced face detector (YOLOv8 with fallbacks)"""
        if EmotionService._advanced_face_detector is None:
            EmotionService._advanced_face_detector = get_face_detector()
        return EmotionService._advanced_face_detector

    @staticmethod
    def _get_mediapipe_face_detector():
        if EmotionService._mediapipe_face_detector is not None:
            return EmotionService._mediapipe_face_detector

        try:
            mp = importlib.import_module("mediapipe")
            if hasattr(mp, "solutions") and hasattr(mp.solutions, "face_detection"):
                EmotionService._mediapipe_face_detector = mp.solutions.face_detection.FaceDetection(
                    model_selection=0,
                    min_detection_confidence=0.4
                )
                return EmotionService._mediapipe_face_detector
        except Exception:
            pass

        try:
            mp_face_detection = importlib.import_module("mediapipe.python.solutions.face_detection")
            EmotionService._mediapipe_face_detector = mp_face_detection.FaceDetection(
                model_selection=0,
                min_detection_confidence=0.4
            )
            return EmotionService._mediapipe_face_detector
        except Exception:
            return None

    @staticmethod
    def _enhance_frame(frame: np.ndarray) -> np.ndarray:
        """Apply preprocessing to improve detection quality"""
        # Convert to LAB for better contrast enhancement
        lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB)
        l_channel, a, b = cv2.split(lab)
        
        # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        l_channel = clahe.apply(l_channel)
        
        enhanced = cv2.merge([l_channel, a, b])
        enhanced = cv2.cvtColor(enhanced, cv2.COLOR_LAB2BGR)
        
        return enhanced

    @staticmethod
    def _decode_base64_image(frame_data: str) -> np.ndarray:
        if not frame_data:
            raise ValueError("Empty frame data")

        if "," in frame_data:
            frame_data = frame_data.split(",", 1)[1]

        img_bytes = base64.b64decode(frame_data)
        logging.getLogger(__name__).debug(f"Decoded image bytes: {len(img_bytes)}")
        img_np = np.frombuffer(img_bytes, np.uint8)
        frame = cv2.imdecode(img_np, cv2.IMREAD_COLOR)
        if frame is None or frame.size == 0:
            raise ValueError("Invalid frame image")
        logging.getLogger(__name__).debug(f"Decoded frame shape: {frame.shape}")
        return frame

    @staticmethod
    def _detect_face(frame_bgr: np.ndarray) -> Optional[np.ndarray]:
        """Detect face using advanced detector (YOLOv8 + fallbacks)"""
        logger = logging.getLogger(__name__)
        
        # Resize for consistency and performance
        try:
            resized = cv2.resize(frame_bgr, (640, 480), interpolation=cv2.INTER_AREA)
        except Exception:
            resized = frame_bgr

        # Apply preprocessing for better detection
        enhanced = EmotionService._enhance_frame(resized)
        
        # Use advanced face detector (YOLOv8 with fallbacks)
        detector = EmotionService._get_advanced_face_detector()
        result = detector.detect(enhanced)
        
        logger.debug(f"Face detection result: method={result['method']}, count={result['face_count']}")
        
        if result['face_count'] > 0:
            # Extract the first (largest) face
            bbox = result['faces'][0]
            face = detector.extract_face(enhanced, bbox)
            if face is not None and face.size > 0:
                return face
        
        return None

    @staticmethod
    def _analyze_emotion(face_bgr: np.ndarray) -> Dict:
        logger = logging.getLogger(__name__)
        deepface = EmotionService._get_deepface()

        # Enhance face image for better accuracy
        face_enhanced = EmotionService._enhance_frame(face_bgr)

        # First, run multi-signal analysis for additional confidence
        multi_signal_result = EmotionService._analyze_emotion_multi_signal(face_enhanced)

        # Prefer DeepFace when available
        if deepface:
            try:
                analysis = deepface.analyze(
                    img_path=face_enhanced,
                    actions=['emotion'],
                    detector_backend='skip',
                    enforce_detection=False,
                    silent=True
                )

                data = analysis[0] if isinstance(analysis, list) else analysis
                emotions = data.get("emotion", {}) or {}
                if not emotions:
                    logger.debug("DeepFace returned no emotion scores")
                    # Use multi-signal fallback
                    return multi_signal_result

                dominant_emotion = max(emotions, key=emotions.get).lower()
                mapped = "surprised" if dominant_emotion == "surprise" else dominant_emotion
                confidence = float(emotions[dominant_emotion]) / 100.0

                # Boost confidence if multi-signal agrees
                if multi_signal_result['detected_emotion'] == mapped:
                    # Both methods agree - boost confidence significantly
                    confidence = min(1.0, confidence * 1.15)
                    logger.info(f"Both DeepFace and multi-signal agree on {mapped}")
                elif multi_signal_result['detected_emotion'] != mapped:
                    # Methods disagree - check if one has very high confidence
                    multi_confidence = multi_signal_result.get('confidence', 0.0)
                    
                    # If multi-signal is very confident about a non-happy emotion, prefer it
                    if multi_signal_result['detected_emotion'] in ['sad', 'angry'] and multi_confidence > 0.55:
                        logger.info(f"Multi-signal strongly detected {multi_signal_result['detected_emotion']}, preferring over DeepFace")
                        mapped = multi_signal_result['detected_emotion']
                        confidence = multi_confidence
                    elif mapped == "happy" and multi_confidence < 0.4:
                        # Don't override sad/angry with weak happy signal
                        logger.info(f"DeepFace says happy but multi-signal disagrees, checking confidence")
                        if confidence < 0.45:
                            # Weak happy signal, prefer multi-signal
                            mapped = multi_signal_result['detected_emotion']
                            confidence = multi_confidence
                            logger.info(f"Using multi-signal ({mapped}) instead of weak happy")

                # Normalize DeepFace emotions to 0-1 range
                all_emotions = {}
                for key, value in emotions.items():
                    normalized_key = "surprised" if key.lower() == "surprise" else key.lower()
                    all_emotions[normalized_key] = float(value) / 100.0

                logger.debug(f"DeepFace: {dominant_emotion} ({confidence:.2f}) | Multi-signal: {multi_signal_result['detected_emotion']} ({multi_signal_result['confidence']:.2f})")
                return {
                    "emotion": mapped,
                    "confidence": confidence,
                    "all_emotions": all_emotions,
                    "status": "ok"
                }
            except Exception as e:
                logger.debug(f"DeepFace analysis failed: {e}")

        # Fallback: Use multi-signal detection
        return multi_signal_result

    @staticmethod
    def _analyze_emotion_multi_signal(face_bgr: np.ndarray) -> Dict:
        """
        Multi-signal emotion detection analyzing ALL emotions:
        - HAPPY: Smile detection, bright mouth, raised cheeks
        - SAD: Downturned mouth, reduced eye openness, darker mouth, low contrast
        - ANGRY: Furrowed brows, tight mouth, narrowed eyes, high contrast
        - SURPRISED: Wide eyes, open mouth, raised eyebrows
        - NEUTRAL: Minimal signals, balanced features
        """
        logger = logging.getLogger(__name__)
        
        try:
            # Ensure we have a valid face
            if face_bgr is None or face_bgr.size == 0:
                return {
                    "emotion": "neutral",
                    "confidence": 0.30,
                    "all_emotions": {"neutral": 1.0, "happy": 0.0, "sad": 0.0, "angry": 0.0, "surprised": 0.0},
                    "status": "invalid_face",
                    "detected_emotion": "neutral",
                    "smile_strength": 0.0
                }
            
            h, w = face_bgr.shape[:2]
            gray = cv2.cvtColor(face_bgr, cv2.COLOR_BGR2GRAY)
            gray = cv2.equalizeHist(gray)
            
            # ===== FEATURE EXTRACTION =====
            
            # Mouth region (lower half)
            mouth_region = gray[int(h * 0.55):, :]
            mouth_brightness = float(np.mean(mouth_region)) if mouth_region.size > 0 else 128
            
            # Eye region (upper-middle)
            eye_region = gray[int(h * 0.15):int(h * 0.45), :]
            eye_brightness = float(np.mean(eye_region)) if eye_region.size > 0 else 128
            
            # Mouth edges and contours
            mouth_roi = gray[int(h * 0.55):, :]
            edges = cv2.Canny(mouth_roi, 50, 150)
            contours, _ = cv2.findContours(edges, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
            mouth_contours = len([c for c in contours if cv2.contourArea(c) > 20])
            
            # Entire face contrast
            face_std = float(np.std(gray))
            
            # Forehead region (for brow detection)
            forehead = gray[:int(h * 0.2), :]
            forehead_brightness = float(np.mean(forehead)) if forehead.size > 0 else 128
            
            # ===== EMOTION SCORING =====
            
            emotion_scores = {
                "happy": 0.0,
                "sad": 0.0,
                "angry": 0.0,
                "surprised": 0.0,
                "neutral": 0.0
            }
            
            # ===== HAPPY INDICATORS =====
            smile_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_smile.xml')
            lower_half = gray[int(h * 0.45):, :]
            
            has_smile = False
            for scale_factor in [1.2, 1.3, 1.5, 1.8]:
                for min_neighbors in [4, 6, 8, 10]:
                    smiles = smile_cascade.detectMultiScale(lower_half, scaleFactor=scale_factor, minNeighbors=min_neighbors, minSize=(15, 15))
                    if len(smiles) > 0:
                        has_smile = True
                        emotion_scores["happy"] += 0.4
                        break
                if has_smile:
                    break
            
            # Bright mouth = happy
            mouth_brightness_ratio = mouth_brightness / (eye_brightness + 1e-6)
            if mouth_brightness_ratio > 1.1:
                emotion_scores["happy"] += min(0.3, (mouth_brightness_ratio - 1.0) * 0.3)
            
            # ===== SAD INDICATORS =====
            # Darker mouth than eyes = sad
            if mouth_brightness < eye_brightness * 0.95:
                emotion_scores["sad"] += 0.3
            
            # Low mouth contours = closed/sad mouth
            if mouth_contours < 2:
                emotion_scores["sad"] += 0.25
            
            # Lower overall contrast = sad/neutral
            if face_std < 40:
                emotion_scores["sad"] += 0.2
                emotion_scores["neutral"] += 0.15
            
            # ===== ANGRY INDICATORS =====
            # High contrast (strong features) = angry
            if face_std > 60:
                emotion_scores["angry"] += 0.3
            
            # Mouth much darker than eyes = tense/angry
            if mouth_brightness < eye_brightness * 0.85:
                emotion_scores["angry"] += 0.25
            
            # Forehead darker than eyes = furrowed = angry
            if forehead_brightness < eye_brightness * 0.95:
                emotion_scores["angry"] += 0.2
            
            # ===== SURPRISED INDICATORS =====
            # High eye brightness + open mouth = surprised
            if mouth_contours > 5:
                emotion_scores["surprised"] += 0.3
            
            if mouth_brightness > eye_brightness * 1.2:
                emotion_scores["surprised"] += 0.25
            
            # ===== NEUTRAL FALLBACK =====
            if sum(emotion_scores.values()) < 0.3:
                emotion_scores["neutral"] = 0.6
            else:
                emotion_scores["neutral"] += 0.1
            
            # Normalize scores
            total_score = sum(emotion_scores.values())
            if total_score > 0:
                emotion_scores = {k: v / total_score for k, v in emotion_scores.items()}
            else:
                emotion_scores["neutral"] = 1.0
            
            # ===== DECISION =====
            best_emotion = max(emotion_scores, key=emotion_scores.get)
            best_confidence = emotion_scores[best_emotion]
            
            logger.info(f"Multi-signal scores: {emotion_scores} | Best: {best_emotion} ({best_confidence:.2f})")
            logger.info(f"Features: smile={has_smile}, mouth_ratio={mouth_brightness_ratio:.2f}, contours={mouth_contours}, contrast={face_std:.1f}")
            
            return {
                "emotion": best_emotion,
                "confidence": best_confidence,
                "all_emotions": emotion_scores,
                "status": "multi_signal_ok",
                "detected_emotion": best_emotion,
                "smile_strength": emotion_scores.get("happy", 0.0)
            }
                
        except Exception as e:
            logger.error(f"Multi-signal analysis error: {e}", exc_info=True)
            return {
                "emotion": "neutral",
                "confidence": 0.30,
                "all_emotions": {"neutral": 1.0},
                "status": "analysis_error",
                "detected_emotion": "neutral",
                "smile_strength": 0.0
            }
        return {
            "emotion": "neutral",
            "confidence": 0.30,
            "all_emotions": {"neutral": 1.0},
            "status": "deepface_unavailable"
        }

    @staticmethod
    def _smooth_prediction(session_id: int, emotion: str, all_emotions: Dict[str, float]) -> tuple[str, Dict[str, float]]:
        with EmotionService._lock:
            history = EmotionService._session_emotion_history[session_id]
            history.append((emotion, all_emotions))

            votes = Counter(item[0] for item in history)
            final_emotion, _ = votes.most_common(1)[0]

            keys = set()
            for _, scores in history:
                keys.update(scores.keys())

            averaged = {}
            history_len = len(history)
            for key in keys:
                averaged[key] = sum(scores.get(key, 0.0) for _, scores in history) / history_len

            return final_emotion, averaged
    
    @staticmethod
    def process_emotion_frame(
        frame_data: str,
        child_id: int,
        session_id: int,
        db: Session
    ) -> Dict:
        """Process frame with advanced face detection + DeepFace emotion analysis + smoothing"""
        try:
            frame = EmotionService._decode_base64_image(frame_data)
            face = EmotionService._detect_face(frame)

            if face is None:
                return {
                    'status': 'no_face_detected',
                    'face_detected': False,
                    'emotion': 'neutral',
                    'confidence': 0.0,
                    'all_emotions': {}
                }

            raw = EmotionService._analyze_emotion(face)
            smooth_emotion, smooth_scores = EmotionService._smooth_prediction(
                session_id=session_id,
                emotion=raw['emotion'],
                all_emotions=raw.get('all_emotions', {})
            )

            confidence = float(smooth_scores.get(smooth_emotion, raw.get('confidence', 0.0)))
            result = {
                'status': 'ok',
                'face_detected': True,
                'emotion': smooth_emotion,
                'confidence': confidence,
                'all_emotions': smooth_scores,
                'raw_emotion': raw.get('emotion')
            }

            if result['face_detected']:
                try:
                    emotion_log = EmotionLog(
                        child_id=child_id,
                        session_id=session_id,
                        emotion=result['emotion'],
                        confidence=result['confidence'],
                        frame_data=str(result)
                    )
                    db.add(emotion_log)
                    db.commit()
                except Exception as db_error:
                    import logging
                    logging.getLogger(__name__).debug(f"Could not log to DB: {db_error}")

            return result
        except Exception as e:
            import logging
            logging.getLogger(__name__).error(f"Error processing emotion frame: {e}")
            return {
                'status': 'invalid_frame',
                'face_detected': False,
                'emotion': 'neutral',
                'confidence': 0.0,
                'all_emotions': {}
            }
    
    @staticmethod
    def get_emotion_timeline(
        child_id: int,
        session_id: Optional[int] = None,
        days: int = 7,
        db: Session = None
    ) -> List[Dict]:
        """Get emotion timeline for child"""
        query = db.query(EmotionLog).filter(EmotionLog.child_id == child_id)
        
        if session_id:
            query = query.filter(EmotionLog.session_id == session_id)
        else:
            # Last 7 days
            start_date = datetime.utcnow() - timedelta(days=days)
            query = query.filter(EmotionLog.timestamp >= start_date)
        
        logs = query.order_by(EmotionLog.timestamp).all()
        
        return [{
            'emotion': log.emotion,
            'confidence': log.confidence,
            'timestamp': log.timestamp,
            'session_id': log.session_id
        } for log in logs]
    
    @staticmethod
    def get_emotion_statistics(
        child_id: int,
        days: int = 7,
        db: Session = None
    ) -> Dict:
        """Get emotion statistics for period"""
        start_date = datetime.utcnow() - timedelta(days=days)
        
        logs = db.query(EmotionLog).filter(
            EmotionLog.child_id == child_id,
            EmotionLog.timestamp >= start_date
        ).all()
        
        if not logs:
            return {'error': 'No data available'}
        
        # Count emotions
        emotion_counts = {}
        for log in logs:
            emotion_counts[log.emotion] = emotion_counts.get(log.emotion, 0) + 1
        
        total = len(logs)
        percentages = {emotion: (count/total)*100 for emotion, count in emotion_counts.items()}
        
        return {
            'total_samples': total,
            'emotion_counts': emotion_counts,
            'emotion_percentages': percentages,
            'dominant_emotion': max(emotion_counts.items(), key=lambda x: x[1])[0] if emotion_counts else None
        }

class AttentionService:
    """Service for attention detection and management"""
    
    @staticmethod
    def process_attention_frame(
        frame_data: str,
        child_id: int,
        session_id: int,
        db: Session
    ) -> Dict:
        """Process frame and detect attention level using real AI model"""
        try:
            from app.ai_modules import get_attention_detector
            
            detector = get_attention_detector()
            
            # Decode and process frame
            frame = detector.decode_base64_image(frame_data)
            result = detector.predict_attention(frame)
            
            # Try to log attention to database if available
            if result['face_detected']:
                try:
                    attention_log = AttentionLog(
                        child_id=child_id,
                        session_id=session_id,
                        attention_level=result['attention_level'],
                        eye_gaze_x=result['eye_gaze_x'],
                        eye_gaze_y=result['eye_gaze_y'],
                        head_pose_yaw=result['head_pose_yaw'],
                        head_pose_pitch=result['head_pose_pitch']
                    )
                    db.add(attention_log)
                    db.commit()
                except Exception as db_error:
                    # Continue without database if not available
                    import logging
                    logging.getLogger(__name__).debug(f"Could not log to DB: {db_error}")
            
            return result
        except Exception as e:
            import logging
            logging.getLogger(__name__).error(f"Error processing attention frame: {e}")
            # Return neutral attention if detection fails
            return {
                'face_detected': False,
                'attention_level': 'neutral',
                'eye_gaze_x': 0.5,
                'eye_gaze_y': 0.5,
                'head_pose_yaw': 0.0,
                'head_pose_pitch': 0.0,
                'eye_count': 0
            }
    
    @staticmethod
    def get_attention_score(
        child_id: int,
        session_id: Optional[int] = None,
        db: Session = None
    ) -> float:
        """Calculate attention/focus score (0-100)"""
        query = db.query(AttentionLog).filter(AttentionLog.child_id == child_id)
        
        if session_id:
            query = query.filter(AttentionLog.session_id == session_id)
        
        logs = query.all()
        
        if not logs:
            return 0.0
        
        focused_count = sum(1 for log in logs if log.attention_level == 'focused')
        score = (focused_count / len(logs)) * 100
        
        return round(score, 2)
    
    @staticmethod
    def get_attention_timeline(
        child_id: int,
        session_id: Optional[int] = None,
        days: int = 7,
        db: Session = None
    ) -> List[Dict]:
        """Get attention timeline for child"""
        query = db.query(AttentionLog).filter(AttentionLog.child_id == child_id)
        
        if session_id:
            query = query.filter(AttentionLog.session_id == session_id)
        else:
            start_date = datetime.utcnow() - timedelta(days=days)
            query = query.filter(AttentionLog.timestamp >= start_date)
        
        logs = query.order_by(AttentionLog.timestamp).all()
        
        return [{
            'attention_level': log.attention_level,
            'eye_gaze_x': log.eye_gaze_x,
            'eye_gaze_y': log.eye_gaze_y,
            'head_pose_yaw': log.head_pose_yaw,
            'head_pose_pitch': log.head_pose_pitch,
            'timestamp': log.timestamp,
            'session_id': log.session_id
        } for log in logs]

class BehaviorAnalysisService:
    """Service for behavior analysis and recommendations"""
    
    @staticmethod
    def analyze_session(
        session_id: int,
        db: Session
    ) -> Dict:
        """Analyze complete session and generate recommendations"""
        session = db.query(LearningSession).filter(LearningSession.id == session_id).first()
        
        if not session:
            return {'error': 'Session not found'}
        
        emotion_logs = db.query(EmotionLog).filter(EmotionLog.session_id == session_id).all()
        attention_logs = db.query(AttentionLog).filter(AttentionLog.session_id == session_id).all()
        
        engine = get_behavior_engine()
        
        # Convert logs to dictionaries
        emotion_data = [{'emotion': log.emotion, 'confidence': log.confidence} for log in emotion_logs]
        attention_data = [{'attention_level': log.attention_level} for log in attention_logs]
        
        # Analyze patterns
        patterns = engine.analyze_session_patterns(emotion_data, attention_data)
        
        # Calculate session duration
        duration = (session.ended_at - session.started_at).total_seconds() / 60 if session.ended_at else 0
        
        # Get current state recommendation
        current_emotion = emotion_data[-1]['emotion'] if emotion_data else 'neutral'
        current_attention = attention_data[-1]['attention_level'] if attention_data else 'focused'
        engagement_score = patterns.get('engagement_score', 0)
        
        recommendation = engine.generate_recommendation(
            current_emotion,
            current_attention,
            engagement_score,
            int(duration)
        )
        
        return {
            'session_id': session_id,
            'patterns': patterns,
            'recommendation': recommendation,
            'session_duration': int(duration)
        }
