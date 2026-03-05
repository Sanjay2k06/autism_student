'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores'
import { apiClient } from '@/lib/api-client'
import { WebcamEmotionDetector } from '@/components'

interface StudentProfile {
  id: number
  name: string
  email: string
  age: number
  level: string
  parent_name?: string
  teacher_name?: string
  autism_level?: string
  total_stars: number
  total_points: number
  courses_completed: number
}

interface Emotion {
  emotion: string
  confidence: number
  timestamp: string
}

interface StudentResults {
  emotions: Emotion[]
  summary: {
    total_sessions: number
    total_progress_records: number
    emotion_events: number
    total_points: number
    total_stars: number
  }
}

export default function DashboardPage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)

  const [students, setStudents] = useState<StudentProfile[]>([])
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null)
  const [studentResults, setStudentResults] = useState<StudentResults | null>(null)
  const [onboardingProfile, setOnboardingProfile] = useState<any>(null)
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null)
  const [adminOverview, setAdminOverview] = useState<any>(null)
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [currentEmotion, setCurrentEmotion] = useState<Emotion | null>(null)
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSessionActive, setIsSessionActive] = useState(false)
  const [teacherCourses, setTeacherCourses] = useState<any[]>([])
  const [parentAssignments, setParentAssignments] = useState<any[]>([])
  const lastRewardClaimAtRef = useRef<number>(0)
  const rewardClaimDisabledRef = useRef<boolean>(false)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    const loadDashboard = async () => {
      try {
        setIsLoading(true)
        const onboarding = await apiClient.getOnboardingProfile(user.email)
        setOnboardingProfile(onboarding.profile || null)

        if (user.role === 'parent') {
          const parentStudents = await apiClient.getParentStudents(user.email)
          const linkedStudents = parentStudents.students || []
          setStudents(linkedStudents)
          if (linkedStudents.length > 0) {
            setSelectedStudentId(linkedStudents[0].id)
            setStudentProfile(linkedStudents[0])
          }

          const assignments = await apiClient.getParentStudentCourses(user.email)
          setParentAssignments(assignments.assignments || [])
        }

        if (user.role === 'teacher') {
          const teacherStudents = await apiClient.getTeacherStudents(user.email)
          const linkedStudents = teacherStudents.students || []
          setStudents(linkedStudents)
          if (linkedStudents.length > 0) {
            setSelectedStudentId(linkedStudents[0].id)
            setStudentProfile(linkedStudents[0])
          }

          const courses = await apiClient.getTeacherCourses(user.email)
          setTeacherCourses(courses.courses || [])
        }

        if (user.role === 'admin') {
          const overview = await apiClient.getAdminOverview()
          setAdminOverview(overview)
          const allStudents = overview.students || []
          setStudents(allStudents)
          if (allStudents.length > 0) {
            setSelectedStudentId(allStudents[0].id)
            setStudentProfile(allStudents[0])
          }
        }

        const leaderboardData = await apiClient.getLeaderboard()
        setLeaderboard(Array.isArray(leaderboardData) ? leaderboardData : (leaderboardData.leaderboard || leaderboardData.students || []))
      } catch (error) {
        console.error('Failed to load dashboard:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboard()
  }, [user, router])

  useEffect(() => {
    if (!selectedStudentId) return

    const loadStudentData = async () => {
      try {
        const profile = await apiClient.getStudentProfile(selectedStudentId)
        setStudentProfile(profile)

        const results = await apiClient.getStudentResults(selectedStudentId)
        setStudentResults(results)
      } catch (error) {
        console.error('Failed to load selected student data:', error)
      }
    }

    loadStudentData()
  }, [selectedStudentId])

  const handleStartSession = async () => {
    if (!studentProfile) {
      // If no student profile in demo mode, create a default session
      const isDemoMode = user?.email?.includes('local.dev') || useAuthStore.getState().token === 'demo-token'
      
      if (isDemoMode) {
        // For demo mode, use student ID 1 if no profile is loaded
        const demoStudentId = selectedStudentId || 1
        try {
          setIsSessionActive(true)
          const session = await apiClient.createSession(
            demoStudentId,
            `Demo Learning Session`,
            'Interactive demo learning session',
            30
          )
          setSessionId(session.id)
          console.log('Demo session created:', session)
          return
        } catch (error) {
          console.error('Failed to create demo session:', error)
          setIsSessionActive(false)
          return
        }
      }
      
      // Not in demo mode and no student profile
      console.error('No student profile available')
      return
    }

    try {
      setIsSessionActive(true)
      const session = await apiClient.createSession(
        studentProfile.id,
        `Learning with ${studentProfile?.name || 'Friend'}`,
        'Interactive learning session',
        30
      )
      setSessionId(session.id)
      console.log('Session created:', session)
    } catch (error) {
      console.error('Failed to create session:', error)
      setIsSessionActive(false)
    }
  }

  const handleEmotionDetected = (emotion: string, confidence: number) => {
    const emotionData: Emotion = {
      emotion,
      confidence,
      timestamp: new Date().toISOString()
    }

    setCurrentEmotion(emotionData)

    if (!studentProfile || !isSessionActive || rewardClaimDisabledRef.current) return

    const now = Date.now()
    const cooldownMs = 10000
    if (now - lastRewardClaimAtRef.current < cooldownMs) return
    lastRewardClaimAtRef.current = now

    apiClient.claimReward(studentProfile.id, 1, 10, emotion)
      .then(() => apiClient.getStudentResults(studentProfile.id))
      .then(updated => setStudentResults(updated))
      .catch(err => {
        rewardClaimDisabledRef.current = true
        console.error('Failed to claim reward. Reward auto-claim paused for this session:', err)
      })
  }

  const handleEndSession = async () => {
    if (!sessionId) return

    try {
      await apiClient.endSession(sessionId)
      setIsSessionActive(false)
      setSessionId(null)
      console.log('Session ended')
    } catch (error) {
      console.error('Failed to end session:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-gold mx-auto mb-4"></div>
          <p className="text-accent-gold font-semibold">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-serif font-bold text-accent-gold mb-2">
            {user?.role === 'parent' && `Parent Dashboard - ${user?.full_name}`}
            {user?.role === 'teacher' && `Teacher Dashboard - ${user?.full_name}`}
            {user?.role === 'admin' && `Admin Dashboard - ${user?.full_name}`}
          </h1>
          <p className="text-text-secondary">
            {user?.role === 'parent' && 'Manage your child profile, courses, and emotional progress'}
            {user?.role === 'teacher' && 'Manage students, run emotion detection, and create teacher courses'}
            {user?.role === 'admin' && 'View both parent and teacher data across all students'}
          </p>
        </motion.div>

        {students.length > 0 && (
          <div className="card-gold mb-6">
            <label className="text-text-secondary block mb-2">Select Student</label>
            <select
              value={selectedStudentId || ''}
              onChange={(e) => setSelectedStudentId(Number(e.target.value))}
              className="w-full px-4 py-3 bg-primary-darker border border-accent-gold border-opacity-30 rounded-lg text-text-primary"
            >
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} {student.parent_name ? `• Parent: ${student.parent_name}` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Profile Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card-gold"
          >
            <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">Profile</h2>
            {studentProfile && (
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-accent-gold border-opacity-20">
                  <span className="text-text-secondary">Age:</span>
                  <span className="font-semibold text-text-primary">{studentProfile.age} years</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-accent-gold border-opacity-20">
                  <span className="text-text-secondary">Level:</span>
                  <span className="font-semibold text-accent-gold capitalize">{studentProfile.level}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-accent-gold border-opacity-20">
                  <span className="text-text-secondary">Courses:</span>
                  <span className="font-semibold text-accent-gold">{studentProfile.courses_completed}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-text-secondary">Email:</span>
                  <span className="text-sm text-text-primary">{studentProfile.email}</span>
                </div>
                {studentProfile.autism_level && (
                  <div className="flex justify-between items-center py-2 border-t border-accent-gold border-opacity-20">
                    <span className="text-text-secondary">Autism:</span>
                    <span className="font-semibold text-accent-gold-light uppercase">{studentProfile.autism_level}</span>
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Stats Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card-gold"
          >
            <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">Your Stats</h2>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-text-secondary font-semibold">Stars</span>
                  <span className="text-3xl font-bold text-accent-gold">{studentResults?.summary?.total_stars || studentProfile?.total_stars || 0}</span>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-text-secondary font-semibold">Points</span>
                  <span className="text-3xl font-bold text-accent-gold-light">{studentResults?.summary?.total_points || studentProfile?.total_points || 0}</span>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-text-secondary font-semibold">Emotion Events</span>
                  <span className="text-2xl font-bold text-accent-gold-light">{studentResults?.summary?.emotion_events || 0}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Session Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="card-gold"
          >
            <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">Learning Session</h2>
            {!isSessionActive ? (
              <motion.button
                onClick={handleStartSession}
                disabled={!studentProfile && !user?.email?.includes('local.dev')}
                className="w-full btn-premium py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Start New Session {studentProfile ? `for ${studentProfile.name}` : '(Demo)'}
              </motion.button>
            ) : (
              <div className="space-y-3">
                <div className="glass rounded p-3 text-center border border-accent-gold border-opacity-20">
                  <p className="text-sm text-text-secondary mb-2">Session Active</p>
                  <p className="text-2xl font-bold text-accent-gold">#{sessionId}</p>
                </div>
                <p className="text-text-secondary text-sm text-center py-2">
                  📹 Webcam emotion detection active below
                </p>
                <motion.button
                  onClick={handleEndSession}
                  className="w-full py-2 border border-red-500 border-opacity-40 rounded-lg text-red-400 hover:bg-red-500 hover:bg-opacity-10 transition font-semibold"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  End Session
                </motion.button>
              </div>
            )}
          </motion.div>
        </div>

        {(user?.role === 'teacher' || user?.role === 'admin' || user?.role === 'parent') && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-8 ${isSessionActive ? '' : 'hidden'}`}
          >
            {isSessionActive && (
              <>
                <h2 className="text-2xl font-serif font-bold text-accent-gold mb-4">📹 Emotion Detection Session</h2>
                <div className="card-gold p-0 overflow-hidden">
                  <WebcamEmotionDetector
                    sessionId={sessionId}
                    onEmotionDetected={handleEmotionDetected}
                    isActive={isSessionActive}
                  />
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* Current Emotion Display */}
        {currentEmotion && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-gold mb-8"
          >
            <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">Current Emotion</h2>
            <div className="flex items-center gap-6">
              <div className="text-6xl">
                {currentEmotion.emotion === 'happy' && '😊'}
                {currentEmotion.emotion === 'sad' && '😢'}
                {currentEmotion.emotion === 'angry' && '😠'}
                {currentEmotion.emotion === 'neutral' && '😐'}
                {currentEmotion.emotion === 'surprised' && '😮'}
                {currentEmotion.emotion === 'confused' && '😕'}
                {currentEmotion.emotion === 'calm' && '😌'}
                {currentEmotion.emotion === 'excited' && '🤩'}
              </div>
              <div>
                <p className="text-3xl font-bold text-accent-gold capitalize mb-2">
                  {currentEmotion.emotion}
                </p>
                <p className="text-text-secondary">
                  Confidence: <span className="font-semibold text-text-primary">{(currentEmotion.confidence * 100).toFixed(1)}%</span>
                </p>
                <p className="text-sm text-text-secondary mt-2">
                  {new Date(currentEmotion.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Parent Student Results and Emotions */}
        {user?.role === 'parent' && studentResults && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-gold mb-8"
          >
            <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">Child Results & Emotions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass rounded-lg p-4 border border-accent-gold border-opacity-20">
                <h3 className="text-accent-gold font-semibold mb-3">Recent Emotions</h3>
                <div className="space-y-2 max-h-56 overflow-auto">
                  {(studentResults.emotions || []).slice(-8).reverse().map((entry, idx) => (
                    <div key={`${entry.timestamp}-${idx}`} className="flex justify-between text-sm">
                      <span className="text-text-primary capitalize">{entry.emotion}</span>
                      <span className="text-text-secondary">{(entry.confidence * 100).toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass rounded-lg p-4 border border-accent-gold border-opacity-20">
                <h3 className="text-accent-gold font-semibold mb-3">Course Assignments</h3>
                <div className="space-y-2 text-sm text-text-primary">
                  {parentAssignments.length === 0 && <p className="text-text-secondary">No assigned courses yet.</p>}
                  {parentAssignments.map((assignment: any, idx: number) => (
                    <p key={idx}>Student #{assignment.student_id}: {assignment.course_ids?.length || 0} course(s)</p>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {user?.role === 'teacher' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-gold mb-8"
          >
            <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">Teacher Courses</h2>
            <div className="space-y-2 text-sm text-text-primary">
              {teacherCourses.length === 0 && <p className="text-text-secondary">No teacher-created courses yet.</p>}
              {teacherCourses.map((course: any) => (
                <p key={course.id}>{course.title} • {course.level}</p>
              ))}
            </div>
          </motion.div>
        )}

        {user?.role === 'admin' && adminOverview && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-gold mb-8"
          >
            <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">Admin Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass rounded-lg p-4 border border-accent-gold border-opacity-20">
                <p className="text-text-secondary">Students</p>
                <p className="text-3xl font-bold text-accent-gold">{adminOverview.totals?.students || 0}</p>
              </div>
              <div className="glass rounded-lg p-4 border border-accent-gold border-opacity-20">
                <p className="text-text-secondary">Parents</p>
                <p className="text-3xl font-bold text-accent-gold">{adminOverview.totals?.parents || 0}</p>
              </div>
              <div className="glass rounded-lg p-4 border border-accent-gold border-opacity-20">
                <p className="text-text-secondary">Teachers</p>
                <p className="text-3xl font-bold text-accent-gold">{adminOverview.totals?.teachers || 0}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card-gold"
        >
          <h2 className="text-xl font-serif font-bold text-accent-gold mb-4">Leaderboard</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-accent-gold border-opacity-20">
                  <th className="text-left py-3 px-4 text-text-secondary">Rank</th>
                  <th className="text-left py-3 px-4 text-text-secondary">Student</th>
                  <th className="text-left py-3 px-4 text-text-secondary">Points</th>
                  <th className="text-left py-3 px-4 text-text-secondary">Stars</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(leaderboard) && leaderboard.length > 0 ? (
                  leaderboard.slice(0, 5).map((student: any, index: number) => {
                    const isDemoUser = user?.email?.includes('demo') || user?.email?.includes('local.dev')
                    const displayName = isDemoUser ? (student.name || student.student_name || 'Student') : `Student ${index + 1}`
                    return (
                    <tr
                      key={student.student_id || student.id || index}
                      className={`border-b border-accent-gold border-opacity-10 ${
                        (student.student_id || student.id) === studentProfile?.id
                          ? 'bg-accent-gold bg-opacity-5'
                          : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-bold text-accent-gold">#{student.rank || index + 1}</td>
                      <td className="py-3 px-4 text-text-primary">{displayName}</td>
                      <td className="py-3 px-4 text-accent-gold-light font-semibold">
                        {student.total_points || student.points || 0}
                      </td>
                      <td className="py-3 px-4 text-accent-gold font-semibold">
                        {student.total_stars || student.stars || 0}
                      </td>
                    </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 px-4 text-center text-text-secondary">
                      No leaderboard data available yet. Start learning to appear here!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
