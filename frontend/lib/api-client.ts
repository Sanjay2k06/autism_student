import axios, { AxiosInstance, AxiosError } from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'

class ApiClient {
  private client: AxiosInstance
  private token: string | null = null

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor
    this.client.interceptors.request.use((config) => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`
      }
      return config
    })

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Handle unauthorized
          localStorage.removeItem('token')
          window.location.href = '/auth/login'
        }
        return Promise.reject(error)
      }
    )

    // Load token from storage
    this.loadToken()
  }

  loadToken() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token')
    }
  }

  setToken(token: string) {
    this.token = token
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token)
    }
  }

  clearToken() {
    this.token = null
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
    }
  }

  // Auth endpoints
  async signup(email: string, password: string, full_name: string, role: string) {
    const response = await this.client.post('/api/auth/signup', {
      email,
      password,
      full_name,
      role,
    })
    return response.data
  }

  async login(email: string, password: string) {
    const response = await this.client.post('/api/auth/login', new URLSearchParams({
      username: email,
      password,
    }), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    if (response.data.access_token) {
      this.setToken(response.data.access_token)
    }
    return response.data
  }

  async getMe() {
    const response = await this.client.get('/api/auth/me')
    return response.data
  }

  // Emotion endpoints
  async detectEmotion(frame_data: string, session_id: number) {
    const response = await this.client.post('/api/emotion/detect', {
      frame_data,
      session_id,
    })
    return response.data
  }

  async getEmotionTimeline(child_id: number, session_id?: number, days: number = 7) {
    const response = await this.client.get(`/api/emotion/timeline/${child_id}`, {
      params: { session_id, days },
    })
    return response.data
  }

  async getEmotionStats(child_id: number, days: number = 7) {
    const response = await this.client.get(`/api/emotion/statistics/${child_id}`, {
      params: { days },
    })
    return response.data
  }

  // Attention endpoints
  async detectAttention(session_id: number, frame_data: string) {
    const response = await this.client.post('/api/attention/detect', {
      frame_data,
      session_id,
    })
    return response.data
  }

  async getAttentionScore(child_id: number, session_id?: number) {
    const response = await this.client.get(`/api/attention/score/${child_id}`, {
      params: { session_id },
    })
    return response.data
  }

  async getAttentionTimeline(child_id: number, session_id?: number, days: number = 7) {
    const response = await this.client.get(`/api/attention/timeline/${child_id}`, {
      params: { session_id, days },
    })
    return response.data
  }

  // Learning endpoints
  async createSession(child_id: number, title: string, content: string, duration_minutes: number) {
    const response = await this.client.post('/api/learning/sessions', {
      child_id,
      title,
      content,
      duration_minutes,
    })
    return response.data
  }

  async getSession(session_id: number) {
    const response = await this.client.get(`/api/learning/sessions/${session_id}`)
    return response.data
  }

  async endSession(session_id: number, engagement_score: number = 0) {
    const response = await this.client.put(`/api/learning/sessions/${session_id}/end`, {
      engagement_score,
    })
    return response.data
  }

  async getChildSessions(child_id: number, skip: number = 0, limit: number = 10) {
    const response = await this.client.get(`/api/learning/sessions/child/${child_id}`, {
      params: { skip, limit },
    })
    return response.data
  }

  // Reports endpoints
  async getSessionReport(session_id: number) {
    const response = await this.client.get(`/api/reports/session/${session_id}`)
    return response.data
  }

  async getWeeklyReport(child_id: number) {
    const response = await this.client.get(`/api/reports/child/${child_id}/weekly`)
    return response.data
  }

  async getMonthlyReport(child_id: number) {
    const response = await this.client.get(`/api/reports/child/${child_id}/monthly`)
    return response.data
  }

  async getAllReports(child_id: number, skip: number = 0, limit: number = 10) {
    const response = await this.client.get(`/api/reports/child/${child_id}/all`, {
      params: { skip, limit },
    })
    return response.data
  }

  // Student profile endpoints
  async getStudentProfile(student_id: number) {
    const response = await this.client.get(`/api/learning/students/${student_id}`)
    return response.data
  }

  async getAllStudents(skip: number = 0, limit: number = 10) {
    const response = await this.client.get('/api/learning/students', {
      params: { skip, limit },
    })
    return response.data
  }

  async createStudent(name: string, email: string, age: number, level: string = 'beginner') {
    const response = await this.client.post('/api/learning/students', {
      name,
      email,
      age,
      level,
    })
    return response.data
  }

  async createStudentWithLinks(payload: {
    name: string
    email: string
    age: number
    level?: string
    parent_name?: string
    teacher_name?: string
    autism_level?: string
    parent_email?: string
    teacher_email?: string
  }) {
    const response = await this.client.post('/api/learning/students', payload)
    return response.data
  }

  async saveOnboardingProfile(payload: {
    role: string
    user_name: string
    email: string
    child_name?: string
    child_age?: number
    autism_level?: string
    learning_level?: string
  }) {
    const response = await this.client.post('/api/learning/onboarding/profile', payload)
    return response.data
  }

  async getOnboardingProfile(email: string) {
    const response = await this.client.get('/api/learning/onboarding/profile', {
      params: { email },
    })
    return response.data
  }

  async parentAddChild(payload: {
    parent_email: string
    parent_name: string
    child_name: string
    child_age: number
    autism_level: string
    child_email?: string
  }) {
    const response = await this.client.post('/api/learning/parent/add-child', payload)
    return response.data
  }

  async getParentStudents(parentEmail: string) {
    const response = await this.client.get(`/api/learning/parent/${encodeURIComponent(parentEmail)}/students`)
    return response.data
  }

  async getTeacherStudents(teacherEmail: string) {
    const response = await this.client.get(`/api/learning/teacher/${encodeURIComponent(teacherEmail)}/students`)
    return response.data
  }

  async getAdminOverview() {
    const response = await this.client.get('/api/learning/admin/overview')
    return response.data
  }

  async getStudentResults(studentId: number) {
    const response = await this.client.get(`/api/learning/results/${studentId}`)
    return response.data
  }

  // Progress tracking endpoints
  async trackProgress(student_id: number, course_id: number, points: number, stars: number) {
    const response = await this.client.post('/api/learning/progress', {
      student_id,
      course_id,
      points,
      stars,
    })
    return response.data
  }

  async getProgress(student_id: number) {
    const response = await this.client.get(`/api/learning/progress/${student_id}`)
    return response.data
  }

  async getStudentStats(student_id: number) {
    const response = await this.client.get(`/api/learning/stats/${student_id}`)
    return response.data
  }

  async getStudentDashboard(student_id: number) {
    const response = await this.client.get(`/api/learning/dashboard/${student_id}`)
    return response.data
  }

  // Rewards endpoints
  async claimReward(student_id: number, activity_id: number, points: number, emotion: string) {
    const response = await this.client.post('/api/rewards/claim', {
      student_id,
      activity_id,
      points,
      emotion,
    })
    return response.data
  }

  async getRewards(student_id: number) {
    const response = await this.client.get(`/api/rewards/student/${student_id}`)
    return response.data
  }

  async trackEmotionForReward(student_id: number, emotion: string, activity_id: number) {
    const response = await this.client.post('/api/rewards/emotion-track', {
      student_id,
      emotion,
      activity_id,
    })
    return response.data
  }

  async getLeaderboard(limit: number = 10) {
    const response = await this.client.get('/api/rewards/leaderboard', {
      params: { limit },
    })
    return response.data
  }

  async parentAssignCourse(payload: { parent_email: string; student_id: number; course_id: number }) {
    const response = await this.client.post('/api/courses/parent/assign', payload)
    return response.data
  }

  async getParentStudentCourses(parentEmail: string) {
    const response = await this.client.get(`/api/courses/parent/${encodeURIComponent(parentEmail)}/students-courses`)
    return response.data
  }

  async createTeacherCourse(payload: {
    teacher_email: string
    title: string
    description: string
    level?: string
    student_id?: number
    autism_level?: string
  }) {
    const response = await this.client.post('/api/courses/teacher/create', payload)
    return response.data
  }

  async getTeacherCourses(teacherEmail: string) {
    const response = await this.client.get(`/api/courses/teacher/${encodeURIComponent(teacherEmail)}/courses`)
    return response.data
  }

  async getAssignedCourses(studentId: number) {
    const response = await this.client.get(`/api/courses/student/${studentId}/assigned`)
    return response.data
  }

  // AI Course Generation
  async generateCourse(payload: {
    topic: string
    age: number
    autism_level: string
  }) {
    const response = await this.client.post('/api/courses/generate', payload)
    return response.data
  }
}

export const apiClient = new ApiClient()

