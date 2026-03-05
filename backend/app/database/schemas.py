from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, JSON, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from app.database.postgres import Base
import enum

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    TEACHER = "teacher"
    PARENT = "parent"

class EmotionType(str, enum.Enum):
    HAPPY = "happy"
    SAD = "sad"
    ANGRY = "angry"
    NEUTRAL = "neutral"
    CONFUSED = "confused"
    SURPRISED = "surprised"

class AttentionLevel(str, enum.Enum):
    FOCUSED = "focused"
    DISTRACTED = "distracted"
    LOOKING_AWAY = "looking_away"
    FATIGUED = "fatigued"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    role = Column(SQLEnum(UserRole), default=UserRole.TEACHER)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    children = relationship("Child", back_populates="teacher")
    sessions = relationship("LearningSession", back_populates="creator")
    
class Child(Base):
    __tablename__ = "children"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    age = Column(Integer)
    teacher_id = Column(Integer, ForeignKey("users.id"))
    profile_data = Column(JSON)
    special_needs = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    teacher = relationship("User", back_populates="children")
    sessions = relationship("LearningSession", back_populates="child")
    emotion_logs = relationship("EmotionLog", back_populates="child")
    attention_logs = relationship("AttentionLog", back_populates="child")

class LearningSession(Base):
    __tablename__ = "learning_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    child_id = Column(Integer, ForeignKey("children.id"))
    creator_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String)
    content = Column(String)
    duration_minutes = Column(Integer)
    engagement_score = Column(Float)
    started_at = Column(DateTime, default=datetime.utcnow)
    ended_at = Column(DateTime)
    
    # Relationships
    child = relationship("Child", back_populates="sessions")
    creator = relationship("User", back_populates="sessions")
    emotion_logs = relationship("EmotionLog", back_populates="session")
    attention_logs = relationship("AttentionLog", back_populates="session")

class EmotionLog(Base):
    __tablename__ = "emotion_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    child_id = Column(Integer, ForeignKey("children.id"))
    session_id = Column(Integer, ForeignKey("learning_sessions.id"))
    emotion = Column(SQLEnum(EmotionType))
    confidence = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow)
    frame_data = Column(JSON)
    
    # Relationships
    child = relationship("Child", back_populates="emotion_logs")
    session = relationship("LearningSession", back_populates="emotion_logs")

class AttentionLog(Base):
    __tablename__ = "attention_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    child_id = Column(Integer, ForeignKey("children.id"))
    session_id = Column(Integer, ForeignKey("learning_sessions.id"))
    attention_level = Column(SQLEnum(AttentionLevel))
    eye_gaze_x = Column(Float)
    eye_gaze_y = Column(Float)
    head_pose_yaw = Column(Float)
    head_pose_pitch = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    child = relationship("Child", back_populates="attention_logs")
    session = relationship("LearningSession", back_populates="attention_logs")

class Recommendation(Base):
    __tablename__ = "recommendations"
    
    id = Column(Integer, primary_key=True, index=True)
    child_id = Column(Integer, ForeignKey("children.id"))
    session_id = Column(Integer, ForeignKey("learning_sessions.id"))
    recommendation_type = Column(String)  # "content_adjustment", "break", "focus_exercise"
    content = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

class Report(Base):
    __tablename__ = "reports"
    
    id = Column(Integer, primary_key=True, index=True)
    child_id = Column(Integer, ForeignKey("children.id"))
    report_type = Column(String)  # "weekly", "monthly", "session"
    data = Column(JSON)
    generated_at = Column(DateTime, default=datetime.utcnow)
