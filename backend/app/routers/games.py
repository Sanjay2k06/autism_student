from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import random
from datetime import datetime, timedelta

router = APIRouter(prefix="/games", tags=["games"])

class QuizQuestion(BaseModel):
    id: int
    question: str
    options: List[str]
    correct_answer: int
    emotion: str
    image_url: str

class QuizAnswer(BaseModel):
    question_id: int
    selected_answer: int
    time_taken: float

class QuizResult(BaseModel):
    score: int
    total: int
    correct_answers: int
    stars_earned: int
    reward_unlocked: Optional[str]

class MemoryCard(BaseModel):
    id: int
    character: str
    image_url: str
    matched: bool = False

class GameProgress(BaseModel):
    user_id: int
    total_stars: int
    games_played: int
    achievements: List[str]
    unlocked_characters: List[str]
    daily_streak: int

# Emotion recognition quiz questions
QUIZ_QUESTIONS = [
    {
        "id": 1,
        "question": "How is this character feeling?",
        "options": ["Happy", "Sad", "Angry", "Surprised"],
        "correct_answer": 0,
        "emotion": "happy",
        "image_url": "https://i.pinimg.com/originals/35/91/2c/35912c67030bfc9f2c67c7e71dbddf65.png"
    },
    {
        "id": 2,
        "question": "What emotion does this show?",
        "options": ["Confused", "Excited", "Calm", "Worried"],
        "correct_answer": 1,
        "emotion": "excited",
        "image_url": "https://assets.pokemon.com/assets/cms2/img/pokedex/full/025.png"
    },
    {
        "id": 3,
        "question": "How does Doraemon feel here?",
        "options": ["Tired", "Happy", "Scared", "Bored"],
        "correct_answer": 1,
        "emotion": "happy",
        "image_url": "https://i.pinimg.com/originals/6c/49/ab/6c49ab9b8f6c42e14b4b6df692bac64c.png"
    },
    {
        "id": 4,
        "question": "What is this character expressing?",
        "options": ["Love", "Anger", "Fear", "Joy"],
        "correct_answer": 3,
        "emotion": "joy",
        "image_url": "https://i.pinimg.com/originals/35/91/2c/35912c67030bfc9f2c67c7e71dbddf65.png"
    },
    {
        "id": 5,
        "question": "Identify the emotion:",
        "options": ["Surprised", "Sleepy", "Hungry", "Proud"],
        "correct_answer": 0,
        "emotion": "surprised",
        "image_url": "https://assets.pokemon.com/assets/cms2/img/pokedex/full/025.png"
    }
]

# Memory game characters
MEMORY_CHARACTERS = [
    {"character": "shinchan", "image_url": "https://i.pinimg.com/originals/35/91/2c/35912c67030bfc9f2c67c7e71dbddf65.png"},
    {"character": "doraemon", "image_url": "https://i.pinimg.com/originals/6c/49/ab/6c49ab9b8f6c42e14b4b6df692bac64c.png"},
    {"character": "pikachu", "image_url": "https://assets.pokemon.com/assets/cms2/img/pokedex/full/025.png"},
    {"character": "nobita", "image_url": "https://i.pinimg.com/originals/45/3e/12/453e1245de8c45e8e9f9a8d7c6b5e4f3.png"},
    {"character": "dorami", "image_url": "https://i.pinimg.com/originals/8a/7d/3f/8a7d3f923e8d4e8a9f8b7c6d5e4a3b2c.png"},
    {"character": "totoro", "image_url": "https://i.pinimg.com/originals/f1/5e/28/f15e28e8e3e3e5e7e4f9b4a7f2b8d9c3.png"},
]

# Game progress storage (in-memory for demo)
game_progress_db = {}

@router.get("/quiz/questions")
async def get_quiz_questions(difficulty: str = "easy", count: int = 5):
    """Get random quiz questions for emotion recognition game"""
    questions = random.sample(QUIZ_QUESTIONS, min(count, len(QUIZ_QUESTIONS)))
    return {"questions": questions}

@router.post("/quiz/submit", response_model=QuizResult)
async def submit_quiz(answers: List[QuizAnswer], user_id: int = 1):
    """Submit quiz answers and get results with rewards"""
    correct = 0
    total = len(answers)
    
    for answer in answers:
        question = next((q for q in QUIZ_QUESTIONS if q["id"] == answer.question_id), None)
        if question and question["correct_answer"] == answer.selected_answer:
            correct += 1
    
    score = int((correct / total) * 100) if total > 0 else 0
    
    # Calculate stars (1-3 based on score)
    stars = 1
    if score >= 80:
        stars = 3
    elif score >= 60:
        stars = 2
    
    # Unlock rewards at certain scores
    reward_unlocked = None
    if score == 100:
        reward_unlocked = "Perfect Score Badge! 🏆"
    elif score >= 80:
        reward_unlocked = "Star Student Badge! ⭐"
    
    # Update user progress
    if user_id not in game_progress_db:
        game_progress_db[user_id] = {
            "total_stars": 0,
            "games_played": 0,
            "achievements": [],
            "unlocked_characters": ["shinchan", "doraemon"],
            "daily_streak": 0
        }
    
    game_progress_db[user_id]["total_stars"] += stars
    game_progress_db[user_id]["games_played"] += 1
    
    if reward_unlocked and reward_unlocked not in game_progress_db[user_id]["achievements"]:
        game_progress_db[user_id]["achievements"].append(reward_unlocked)
    
    return QuizResult(
        score=score,
        total=total,
        correct_answers=correct,
        stars_earned=stars,
        reward_unlocked=reward_unlocked
    )

@router.get("/memory/cards")
async def get_memory_cards(pairs: int = 6):
    """Get cards for memory matching game"""
    # Select random characters and duplicate them for pairs
    selected = random.sample(MEMORY_CHARACTERS, min(pairs, len(MEMORY_CHARACTERS)))
    
    cards = []
    card_id = 0
    for char in selected:
        # Add each character twice (for matching pairs)
        cards.append({
            "id": card_id,
            "character": char["character"],
            "image_url": char["image_url"],
            "matched": False
        })
        card_id += 1
        cards.append({
            "id": card_id,
            "character": char["character"],
            "image_url": char["image_url"],
            "matched": False
        })
        card_id += 1
    
    # Shuffle cards
    random.shuffle(cards)
    
    return {"cards": cards}

@router.post("/memory/complete")
async def complete_memory_game(moves: int, time_seconds: float, user_id: int = 1):
    """Complete memory game and earn rewards"""
    # Calculate stars based on moves and time
    stars = 3
    if moves > 20:
        stars = 2
    if moves > 30:
        stars = 1
    
    # Add time bonus
    if time_seconds < 60:
        stars = min(3, stars + 1)
    
    # Update progress
    if user_id not in game_progress_db:
        game_progress_db[user_id] = {
            "total_stars": 0,
            "games_played": 0,
            "achievements": [],
            "unlocked_characters": ["shinchan", "doraemon"],
            "daily_streak": 0
        }
    
    game_progress_db[user_id]["total_stars"] += stars
    game_progress_db[user_id]["games_played"] += 1
    
    reward = None
    if moves < 15:
        reward = "Memory Master! 🧠"
        if reward not in game_progress_db[user_id]["achievements"]:
            game_progress_db[user_id]["achievements"].append(reward)
    
    return {
        "stars_earned": stars,
        "moves": moves,
        "time_seconds": time_seconds,
        "reward": reward,
        "total_stars": game_progress_db[user_id]["total_stars"]
    }

@router.get("/progress/{user_id}", response_model=GameProgress)
async def get_game_progress(user_id: int):
    """Get user's game progress and achievements"""
    if user_id not in game_progress_db:
        # Return default progress
        return GameProgress(
            user_id=user_id,
            total_stars=0,
            games_played=0,
            achievements=[],
            unlocked_characters=["shinchan", "doraemon"],
            daily_streak=0
        )
    
    progress = game_progress_db[user_id]
    return GameProgress(
        user_id=user_id,
        total_stars=progress["total_stars"],
        games_played=progress["games_played"],
        achievements=progress["achievements"],
        unlocked_characters=progress["unlocked_characters"],
        daily_streak=progress["daily_streak"]
    )

@router.post("/daily-reward/{user_id}")
async def claim_daily_reward(user_id: int):
    """Claim daily login reward"""
    if user_id not in game_progress_db:
        game_progress_db[user_id] = {
            "total_stars": 0,
            "games_played": 0,
            "achievements": [],
            "unlocked_characters": ["shinchan", "doraemon"],
            "daily_streak": 0,
            "last_claim": None
        }
    
    progress = game_progress_db[user_id]
    
    # Check if already claimed today
    last_claim = progress.get("last_claim")
    today = datetime.now().date()
    
    if last_claim and last_claim == today:
        raise HTTPException(status_code=400, detail="Already claimed today's reward")
    
    # Increase streak
    if last_claim and (today - last_claim).days == 1:
        progress["daily_streak"] += 1
    else:
        progress["daily_streak"] = 1
    
    progress["last_claim"] = today
    
    # Reward stars based on streak
    stars_reward = min(5, progress["daily_streak"])
    progress["total_stars"] += stars_reward
    
    # Unlock characters based on streak
    unlocked_character = None
    if progress["daily_streak"] == 3 and "pikachu" not in progress["unlocked_characters"]:
        progress["unlocked_characters"].append("pikachu")
        unlocked_character = "pikachu"
    elif progress["daily_streak"] == 7 and "totoro" not in progress["unlocked_characters"]:
        progress["unlocked_characters"].append("totoro")
        unlocked_character = "totoro"
    
    return {
        "stars_earned": stars_reward,
        "daily_streak": progress["daily_streak"],
        "total_stars": progress["total_stars"],
        "unlocked_character": unlocked_character,
        "message": f"Day {progress['daily_streak']} reward claimed! 🎉"
    }

@router.get("/leaderboard")
async def get_leaderboard(limit: int = 10):
    """Get top players leaderboard"""
    # Sort users by total stars
    leaderboard = []
    for user_id, progress in game_progress_db.items():
        leaderboard.append({
            "user_id": user_id,
            "username": f"Student_{user_id}",
            "total_stars": progress["total_stars"],
            "games_played": progress["games_played"],
            "achievements_count": len(progress["achievements"]),
            "daily_streak": progress["daily_streak"]
        })
    
    leaderboard.sort(key=lambda x: x["total_stars"], reverse=True)
    
    return {"leaderboard": leaderboard[:limit]}

@router.get("/achievements/all")
async def get_all_achievements():
    """Get list of all possible achievements"""
    achievements = [
        {"id": "perfect_score", "name": "Perfect Score Badge", "description": "Get 100% on a quiz", "icon": "🏆", "stars_reward": 5},
        {"id": "star_student", "name": "Star Student Badge", "description": "Score 80% or higher", "icon": "⭐", "stars_reward": 3},
        {"id": "memory_master", "name": "Memory Master", "description": "Complete memory game in under 15 moves", "icon": "🧠", "stars_reward": 4},
        {"id": "speed_demon", "name": "Speed Demon", "description": "Complete memory game in under 60 seconds", "icon": "⚡", "stars_reward": 3},
        {"id": "week_warrior", "name": "Week Warrior", "description": "Maintain 7-day login streak", "icon": "🔥", "stars_reward": 10},
        {"id": "game_master", "name": "Game Master", "description": "Play 50 games", "icon": "🎮", "stars_reward": 15},
        {"id": "collector", "name": "Character Collector", "description": "Unlock all characters", "icon": "🎁", "stars_reward": 20},
    ]
    return {"achievements": achievements}
