"""Voice feedback and TTS utilities"""

class VoiceFeedbackSystem:
    """
    Voice feedback system for emotional support
    Integrates with frontend Web Speech API
    """
    
    EMOTION_RESPONSES = {
        "angry": [
            "I understand you're feeling frustrated. Let's take a deep breath together.",
            "It's okay to feel angry. Would you like to take a break?",
            "I can see you're upset. Let's try something calming."
        ],
        "sad": [
            "I notice you're feeling sad. I'm here to help you.",
            "It's okay to feel this way. You're doing great.",
            "Would you like to try something that might help you feel better?"
        ],
        "confused": [
            "That's okay! Let's try this in a different way.",
            "I can explain it again if that helps.",
            "Let's break this down into smaller steps."
        ],
        "happy": [
            "I'm so glad you're enjoying this!",
            "You're doing an amazing job!",
            "Your smile makes me happy too!"
        ],
        "surprised": [
            "That was surprising! Let's explore more.",
            "Wow! That's interesting, isn't it?",
            "I see that caught your attention!"
        ],
        "neutral": [
            "You're doing well. Keep going!",
            "Let's continue with the next activity.",
            "You're focused and ready to learn!"
        ],
        "distracted": [
            "Let's bring our attention back to the activity.",
            "I notice you're looking away. Should we take a break?",
            "Let's focus on one thing at a time."
        ],
        "fatigued": [
            "You've been working hard. Time for a rest!",
            "Let's take a break and recharge.",
            "You did great! Now let's relax a bit."
        ]
    }
    
    @staticmethod
    def get_feedback_text(emotion: str, child_name: str = "friend") -> str:
        """Get appropriate voice feedback for emotion"""
        import random
        responses = VoiceFeedbackSystem.EMOTION_RESPONSES.get(
            emotion.lower(),
            VoiceFeedbackSystem.EMOTION_RESPONSES["neutral"]
        )
        return random.choice(responses)
    
    @staticmethod
    def get_encouragement() -> str:
        """Get random encouragement"""
        encouragements = [
            "You're doing wonderful!",
            "Great job!",
            "Keep up the good work!",
            "I'm proud of you!",
            "You're learning so well!",
            "Excellent effort!",
            "You've got this!",
            "Amazing work!"
        ]
        import random
        return random.choice(encouragements)
