from typing import List, Dict
import random

class RewardSystem:
    """Reward system for student achievements and progress"""
    
    def __init__(self):
        self.rewards = {
            "daily_login": {"stars": 2, "message": "Welcome back! Here's your daily bonus! ⭐"},
            "first_session": {"stars": 5, "message": "Great start! First session completed! 🎉", "badge": "Beginner"},
            "attention_milestone": {"stars": 10, "message": "Amazing focus! You're a star! 🌟", "badge": "Focused"},
            "emotion_recognition": {"stars": 3, "message": "You're getting better at recognizing emotions! 😊"},
            "course_complete": {"stars": 15, "message": "Course completed! You're amazing! 🎓", "badge": "Graduate"},
            "streak_3": {"stars": 5, "message": "3 days in a row! Keep it up! 🔥"},
            "streak_7": {"stars": 10, "message": "7 day streak! Incredible! 🔥🔥", "badge": "Consistent"},
            "streak_30": {"stars": 50, "message": "30 day streak! You're unstoppable! 🏆", "badge": "Master"},
        }
        
        self.character_rewards = [
            {"name": "Shinchan", "unlock_stars": 0, "message": "Your first friend!"},
            {"name": "Doraemon", "unlock_stars": 10, "message": "Doraemon joins you!"},
            {"name": "Pikachu", "unlock_stars": 25, "message": "Pikachu chose you!"},
            {"name": "Totoro", "unlock_stars": 50, "message": "Totoro is here!"},
            {"name": "Nobita", "unlock_stars": 75, "message": "Nobita wants to learn with you!"},
            {"name": "Dorami", "unlock_stars": 100, "message": "Dorami unlocked!"},
        ]
        
        self.badges = {
            "Beginner": {"icon": "🌱", "description": "Started learning journey"},
            "Focused": {"icon": "🎯", "description": "Excellent attention span"},
            "Graduate": {"icon": "🎓", "description": "Completed a course"},
            "Consistent": {"icon": "📅", "description": "7-day learning streak"},
            "Master": {"icon": "👑", "description": "30-day learning streak"},
            "Social": {"icon": "🤝", "description": "Completed social skills course"},
            "Emotional": {"icon": "❤️", "description": "Mastered emotion recognition"},
        }
    
    def calculate_reward(self, achievement_type: str, user_stars: int = 0) -> Dict:
        """Calculate reward based on achievement type"""
        if achievement_type not in self.rewards:
            return {"stars": 1, "message": "Great job!"}
        
        reward = self.rewards[achievement_type].copy()
        
        # Check for character unlocks
        unlocked_character = None
        for char in self.character_rewards:
            if user_stars + reward["stars"] >= char["unlock_stars"] and user_stars < char["unlock_stars"]:
                unlocked_character = char
                break
        
        if unlocked_character:
            reward["character_unlocked"] = unlocked_character
        
        return reward
    
    def get_available_characters(self, total_stars: int) -> List[Dict]:
        """Get list of characters available to user based on stars"""
        available = []
        for char in self.character_rewards:
            if total_stars >= char["unlock_stars"]:
                available.append({**char, "unlocked": True})
            else:
                available.append({
                    **char, 
                    "unlocked": False,
                    "stars_needed": char["unlock_stars"] - total_stars
                })
        return available
    
    def generate_encouragement(self, emotion: str, context: str = "learning") -> str:
        """Generate encouraging message based on emotion and context"""
        encouragements = {
            "happy": [
                "🌟 You're doing amazing! Keep that smile!",
                "😊 Your happiness makes learning fun!",
                "🎉 Great energy! You're a superstar!",
            ],
            "sad": [
                "🤗 It's okay to feel this way. I'm here to help!",
                "💙 Take a deep breath. You're doing great!",
                "🌈 Every expert was once a beginner. Keep going!",
            ],
            "angry": [
                "😌 Let's take a peaceful break together.",
                "🌿 It's okay to feel frustrated. You're learning!",
                "💪 Your effort is amazing. Keep trying!",
            ],
            "confused": [
                "💡 Let's try a different way!",
                "🤔 Questions are good! They help us learn!",
                "📚 Let me explain it another way.",
            ],
            "focused": [
                "🎯 Wow! Great concentration!",
                "⚡ You're in the zone! Amazing!",
                "🌟 Your focus is incredible!",
            ],
            "neutral": [
                "😊 You're doing well! Keep learning!",
                "📖 Let's explore together!",
                "🚀 Ready for the next step?",
            ],
        }
        
        emotion_messages = encouragements.get(emotion, encouragements["neutral"])
        return random.choice(emotion_messages)
    
    def get_milestone_message(self, sessions: int) -> str:
        """Get motivational message based on session count"""
        milestones = {
            1: "🎉 First session! Great start!",
            5: "⭐ 5 sessions! You're building a habit!",
            10: "🌟 10 sessions! You're on fire!",
            20: "🔥 20 sessions! Incredible dedication!",
            50: "🏆 50 sessions! You're a champion!",
            100: "👑 100 sessions! Legendary learner!",
        }
        
        if sessions in milestones:
            return milestones[sessions]
        
        return f"Session #{sessions} - Keep up the great work! 💪"

# Singleton instance
reward_system = RewardSystem()
