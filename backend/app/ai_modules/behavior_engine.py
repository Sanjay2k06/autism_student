from typing import Dict, List, Optional
from enum import Enum

class BehaviorEngine:
    """
    AI Decision engine for adaptive learning
    Makes recommendations based on emotion and attention patterns
    """
    
    def __init__(self):
        """Initialize behavior engine"""
        self.emotion_thresholds = {
            'happy': 0.7,
            'sad': 0.6,
            'angry': 0.6,
            'neutral': 0.5,
            'confused': 0.5,
            'surprised': 0.6
        }
    
    def analyze_session_patterns(
        self,
        emotion_logs: List[Dict],
        attention_logs: List[Dict]
    ) -> Dict[str, any]:
        """
        Analyze emotion and attention patterns from session
        Returns comprehensive analysis
        """
        if not emotion_logs or not attention_logs:
            return {
                'emotion_trend': 'neutral',
                'attention_trend': 'focused',
                'engagement_score': 0.0,
                'issues': []
            }
        
        # Calculate emotion statistics
        emotions = [log['emotion'] for log in emotion_logs]
        emotion_counts = {}
        for emotion in emotions:
            emotion_counts[emotion] = emotion_counts.get(emotion, 0) + 1
        
        dominant_emotion = max(emotion_counts.items(), key=lambda x: x[1])[0]
        
        # Calculate attention statistics
        attention_levels = [log['attention_level'] for log in attention_logs]
        attention_counts = {}
        for level in attention_levels:
            attention_counts[level] = attention_counts.get(level, 0) + 1
        
        dominant_attention = max(attention_counts.items(), key=lambda x: x[1])[0]
        
        # Calculate engagement score (0-100)
        focused_count = attention_counts.get('focused', 0)
        engagement_score = (focused_count / len(attention_logs)) * 100 if attention_logs else 0
        
        return {
            'emotion_trend': dominant_emotion,
            'attention_trend': dominant_attention,
            'engagement_score': round(engagement_score, 2),
            'emotion_distribution': emotion_counts,
            'attention_distribution': attention_counts,
            'total_logs': {
                'emotion': len(emotion_logs),
                'attention': len(attention_logs)
            }
        }
    
    def generate_recommendation(
        self,
        emotion: str,
        attention_level: str,
        engagement_score: float,
        session_duration: int
    ) -> Dict[str, any]:
        """
        Generate recommendation based on current state
        """
        recommendations = []
        recommendation_type = None
        
        # Rule 1: Confused + Low Attention -> Simplify content
        if emotion == 'confused' and attention_level in ['distracted', 'looking_away']:
            recommendation_type = 'content_adjustment'
            recommendations.append({
                'type': 'content_adjustment',
                'priority': 'high',
                'action': 'Simplify learning content',
                'reason': 'Student is confused and distracted',
                'details': 'Break down the current concept into smaller steps'
            })
        
        # Rule 2: Frustrated/Angry -> Suggest break
        if emotion in ['angry', 'sad'] and session_duration > 15:
            recommendation_type = 'break'
            recommendations.append({
                'type': 'break',
                'priority': 'high',
                'action': 'Suggest a 5-minute break',
                'reason': f'Student appears {emotion}',
                'details': 'Short breaks can help reset emotional state'
            })
        
        # Rule 3: Happy + Focused -> Continue
        if emotion == 'happy' and attention_level == 'focused':
            recommendation_type = 'continue'
            recommendations.append({
                'type': 'continue',
                'priority': 'medium',
                'action': 'Continue current lesson',
                'reason': 'Optimal learning state detected',
                'details': 'Student is engaged and in good mood'
            })
        
        # Rule 4: Looking Away -> Attention exercise
        if attention_level == 'looking_away':
            recommendation_type = 'focus_exercise'
            recommendations.append({
                'type': 'focus_exercise',
                'priority': 'high',
                'action': 'Start attention-building exercise',
                'reason': 'Student is looking away from screen',
                'details': 'Use visual focus exercises to re-engage'
            })
        
        # Rule 5: Fatigued -> Suggest more break
        if attention_level == 'fatigued':
            recommendation_type = 'break'
            recommendations.append({
                'type': 'break',
                'priority': 'critical',
                'action': 'Urgent break needed',
                'reason': 'Student appears fatigued',
                'details': 'End session or take extended break'
            })
        
        return {
            'recommendation_type': recommendation_type or 'continue',
            'recommendations': recommendations,
            'confidence': self._calculate_recommendation_confidence(emotion, attention_level)
        }
    
    def _calculate_recommendation_confidence(self, emotion: str, attention_level: str) -> float:
        """Calculate confidence score of recommendation"""
        base_confidence = 0.7
        
        if emotion in ['confused', 'neutral']:
            base_confidence -= 0.1
        
        if attention_level in ['looking_away', 'fatigued']:
            base_confidence += 0.15
        elif attention_level == 'focused':
            base_confidence += 0.2
        
        return min(max(base_confidence, 0.5), 0.95)
    
    def calculate_learning_difficulty(self, engagement_metrics: Dict) -> str:
        """
        Calculate recommended difficulty level
        Returns: 'easy', 'medium', 'hard'
        """
        engagement_score = engagement_metrics.get('engagement_score', 0)
        emotion_trend = engagement_metrics.get('emotion_trend', 'neutral')
        
        if engagement_score < 40 or emotion_trend in ['confused', 'sad']:
            return 'easy'
        elif engagement_score > 80 and emotion_trend in ['happy', 'neutral']:
            return 'hard'
        else:
            return 'medium'

# Global behavior engine instance
behavior_engine = None

def get_behavior_engine() -> BehaviorEngine:
    """Get or create behavior engine instance"""
    global behavior_engine
    if behavior_engine is None:
        behavior_engine = BehaviorEngine()
    return behavior_engine
