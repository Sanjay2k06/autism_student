from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from datetime import datetime, timedelta
import random
from typing import Optional

router = APIRouter(prefix="/rewards", tags=["rewards"])

# ============= REWARD MODELS =============
class RewardClaim(BaseModel):
    student_id: int
    activity_id: int
    points: int
    emotion: Optional[str] = None

class EmotionTrackRequest(BaseModel):
    student_id: int
    emotion: str
    activity_id: Optional[int] = None

class AchievementBadge(BaseModel):
    id: int
    name: str
    description: str
    icon: str
    required_points: int
    unlock_date: Optional[str] = None

# ============= ACHIEVEMENTS/BADGES =============
ACHIEVEMENTS = {
    1: {"name": "First Steps", "description": "Complete your first lesson", "icon": "🎓", "required_points": 10},
    2: {"name": "Star Collector", "description": "Earn 50 stars", "icon": "⭐", "required_points": 50},
    3: {"name": "Happy Learner", "description": "100 happy emotions detected", "icon": "😊", "required_points": 100},
    4: {"name": "Course Expert", "description": "Complete 5 courses", "icon": "🏆", "required_points": 200},
    5: {"name": "Character Master", "description": "Unlock all characters", "icon": "🎭", "required_points": 300},
    6: {"name": "Emotion Master", "description": "All emotions detected 10+ times", "icon": "❤️", "required_points": 150},
    7: {"name": "Consistency King", "description": "7-day learning streak", "icon": "🔥", "required_points": 70},
    8: {"name": "Perfect Week", "description": "100% completion in a week", "icon": "✨", "required_points": 100},
}

# In-memory storage
student_rewards = {}
student_achievements = {}
emotion_count = {}

# Initialize demo data for leaderboard
demo_students = [
    {"id": 1, "name": "Alex Student", "points": 500, "stars": 25, "activities": 12},
    {"id": 2, "name": "Emma Wilson", "points": 450, "stars": 22, "activities": 10},
    {"id": 3, "name": "Oliver Brown", "points": 380, "stars": 19, "activities": 9},
    {"id": 4, "name": "Sophia Davis", "points": 320, "stars": 16, "activities": 8},
    {"id": 5, "name": "Liam Garcia", "points": 280, "stars": 14, "activities": 7},
]

for student in demo_students:
    student_rewards[student["id"]] = {
        "total_points": student["points"],
        "total_stars": student["stars"],
        "activities_completed": student["activities"],
        "rewards_history": []
    }
    student_achievements[student["id"]] = []
    emotion_count[student["id"]] = {}

def ensure_student_reward_record(student_id: int):
    if student_id not in student_rewards:
        student_rewards[student_id] = {
            "total_points": 0,
            "total_stars": 0,
            "activities_completed": 0,
            "rewards_history": []
        }
    if "rewards_history" not in student_rewards[student_id]:
        student_rewards[student_id]["rewards_history"] = []

@router.post("/claim")
async def claim_reward(claim: RewardClaim):
    """Claim points after completing activity"""
    student_id = claim.student_id

    ensure_student_reward_record(student_id)
    
    # Add reward
    student_rewards[student_id]["total_points"] += claim.points
    student_rewards[student_id]["total_stars"] += (claim.points // 10)
    student_rewards[student_id]["activities_completed"] += 1
    
    reward_record = {
        "activity_id": claim.activity_id,
        "points": claim.points,
        "emotion": claim.emotion,
        "claimed_at": datetime.utcnow().isoformat()
    }
    student_rewards[student_id]["rewards_history"].append(reward_record)
    
    # Check for achievements
    new_achievements = []
    total_points = student_rewards[student_id]["total_points"]
    
    if student_id not in student_achievements:
        student_achievements[student_id] = []
    
    for ach_id, ach in ACHIEVEMENTS.items():
        if ach_id not in student_achievements[student_id]:
            if total_points >= ach["required_points"]:
                student_achievements[student_id].append(ach_id)
                new_achievements.append({
                    "id": ach_id,
                    "name": ach["name"],
                    "description": ach["description"],
                    "icon": ach["icon"]
                })
    
    return {
        "status": "success",
        "points_earned": claim.points,
        "total_points": student_rewards[student_id]["total_points"],
        "total_stars": student_rewards[student_id]["total_stars"],
        "new_achievements": new_achievements
    }

@router.get("/student/{student_id}")
async def get_student_rewards(student_id: int):
    """Get student rewards and achievements"""
    ensure_student_reward_record(student_id)
    
    achievements = []
    if student_id in student_achievements:
        for ach_id in student_achievements[student_id]:
            ach = ACHIEVEMENTS[ach_id]
            achievements.append({
                "id": ach_id,
                "name": ach["name"],
                "icon": ach["icon"],
                "unlocked": True
            })
    
    return {
        "student_id": student_id,
        "rewards": student_rewards[student_id],
        "achievements": achievements,
        "total_achievements": len(achievements)
    }

@router.post("/emotion-track")
async def track_emotion(payload: EmotionTrackRequest):
    """Track emotion detection for achievements"""
    student_id = payload.student_id
    emotion = payload.emotion

    if student_id not in emotion_count:
        emotion_count[student_id] = {}
    
    if emotion not in emotion_count[student_id]:
        emotion_count[student_id][emotion] = 0
    
    emotion_count[student_id][emotion] += 1
    
    return {
        "student_id": student_id,
        "emotion": emotion,
        "count": emotion_count[student_id][emotion],
        "emotions_detected": emotion_count[student_id]
    }

@router.get("/leaderboard")
async def get_leaderboard(limit: int = 10):
    """Get top students by points"""
    # Student name mapping
    student_names = {
        1: "Alex Student",
        2: "Emma Wilson",
        3: "Oliver Brown",
        4: "Sophia Davis",
        5: "Liam Garcia",
    }
    
    sorted_students = sorted(
        student_rewards.items(),
        key=lambda x: x[1]["total_points"],
        reverse=True
    )[:limit]
    
    return {
        "leaderboard": [
            {
                "rank": idx + 1,
                "student_id": sid,
                "name": student_names.get(sid, f"Student {sid}"),
                "total_points": sdata["total_points"],
                "total_stars": sdata["total_stars"],
                "activities_completed": sdata["activities_completed"]
            }
            for idx, (sid, sdata) in enumerate(sorted_students)
        ]
    }
