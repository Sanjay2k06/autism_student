export type UserRole = 'admin' | 'teacher' | 'parent'

export interface User {
  id: number
  email: string
  full_name: string
  role: UserRole
  is_active: boolean
  created_at: string
}

export interface AuthToken {
  access_token: string
  token_type: string
  user: User
}

export interface Child {
  id: number
  name: string
  age: number
  teacher_id: number
  special_needs?: string
  created_at: string
  profile_data?: Record<string, any>
}

export type EmotionType = 'happy' | 'sad' | 'angry' | 'neutral' | 'confused' | 'surprised'
export type AttentionLevel = 'focused' | 'distracted' | 'looking_away' | 'fatigued'

export interface EmotionDetection {
  emotion: EmotionType
  confidence: number
  face_detected: boolean
  timestamp: string
}

export interface AttentionDetection {
  attention_level: AttentionLevel
  eye_gaze_x: number
  eye_gaze_y: number
  head_pose_yaw: number
  head_pose_pitch: number
  confidence: number
  timestamp: string
}

export interface LearningSession {
  id: number
  child_id: number
  title: string
  content: string
  duration_minutes: number
  engagement_score?: number
  started_at: string
  ended_at?: string
}

export interface EmotionLog {
  emotion: EmotionType
  confidence: number
  timestamp: string
  session_id: number
}

export interface AttentionLog {
  attention_level: AttentionLevel
  eye_gaze_x: number
  eye_gaze_y: number
  head_pose_yaw: number
  head_pose_pitch: number
  timestamp: string
  session_id: number
}

export interface SessionReport {
  session_id: number
  patterns: {
    emotion_trend: EmotionType
    attention_trend: AttentionLevel
    engagement_score: number
  }
  recommendation: {
    recommendation_type: string
    recommendations: Array<{
      type: string
      priority: string
      action: string
      reason: string
    }>
  }
}
