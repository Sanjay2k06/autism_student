'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores'
import { CharacterMascot, CharacterReward } from '@/components'

export default function ProgressPage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [metrics, setMetrics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('week')
  const [showCelebration, setShowCelebration] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    fetchProgress()
  }, [user, router, timeRange])

  const fetchProgress = async () => {
    setLoading(true)
    try {
      const isDemoMode = user?.email?.includes('local.dev')
      if (isDemoMode) {
        setMetrics(getMockMetrics())
        return
      }

      // Fetch real progress data
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
      const response = await fetch(
        `${apiBase}/api/reports/child/1/${timeRange === 'week' ? 'weekly' : 'monthly'}`
      )
      if (response.ok) {
        const data = await response.json()
        setMetrics(data)
      } else {
        setMetrics(getMockMetrics())
      }
    } catch (error) {
      console.error('Failed to fetch progress:', error)
      setMetrics(getMockMetrics())
    } finally {
      setLoading(false)
    }
  }

  const getMockMetrics = () => ({
    total_sessions: 24,
    average_engagement: 82,
    emotion_distribution: {
      happy: 45,
      focused: 30,
      neutral: 15,
      confused: 7,
      frustrated: 3
    },
    attention_score: 78,
    learning_streak: 7,
    completed_modules: 18,
    achievements: [
      { id: 1, name: 'Early Bird', description: '7-day learning streak', earned: true },
      { id: 2, name: 'Focus Master', description: 'Maintained 80%+ attention for 5 sessions', earned: true },
      { id: 3, name: 'Course Completer', description: 'Completed first course', earned: true },
      { id: 4, name: 'Social Star', description: 'Excelled in social communication', earned: false }
    ],
    weekly_progress: [
      { day: 'Mon', engagement: 75, attention: 70 },
      { day: 'Tue', engagement: 80, attention: 75 },
      { day: 'Wed', engagement: 85, attention: 82 },
      { day: 'Thu', engagement: 78, attention: 76 },
      { day: 'Fri', engagement: 90, attention: 88 },
      { day: 'Sat', engagement: 82, attention: 80 },
      { day: 'Sun', engagement: 86, attention: 84 }
    ]
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-accent-gold mx-auto"></div>
          <p className="text-text-secondary mt-4">Loading progress...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-serif font-bold text-accent-gold mb-2">
            Learning Progress
          </h1>
          <p className="text-text-secondary">
            Track achievements, engagement, and learning milestones
          </p>
        </motion.div>

        {/* Time Range Selector */}
        <div className="mb-8 flex gap-3">
          {['week', 'month', 'all'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-6 py-2 rounded-lg transition ${
                timeRange === range
                  ? 'bg-accent-gold text-primary-dark'
                  : 'bg-primary-darker text-text-secondary hover:bg-primary-dark'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Sessions', value: metrics.total_sessions, icon: '📊', color: 'from-blue-500 to-cyan-500' },
            { label: 'Avg Engagement', value: `${metrics.average_engagement}%`, icon: '🎯', color: 'from-green-500 to-emerald-500' },
            { label: 'Attention Score', value: `${metrics.attention_score}%`, icon: '👁️', color: 'from-purple-500 to-pink-500' },
            { label: 'Learning Streak', value: `${metrics.learning_streak} days`, icon: '🔥', color: 'from-orange-500 to-red-500' }
          ].map((metric, index) => (
            <motion.div
              key={metric.label}
              className="card-gold"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className={`text-3xl mb-3 bg-gradient-to-r ${metric.color} bg-clip-text text-transparent`}>
                {metric.icon}
              </div>
              <div className="text-3xl font-bold text-accent-gold mb-1">{metric.value}</div>
              <div className="text-sm text-text-secondary">{metric.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Emotion Distribution */}
        <motion.div
          className="card-gold mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-2xl font-serif font-bold text-accent-gold mb-6">
            Emotional Patterns
          </h3>
          <div className="space-y-4">
            {Object.entries(metrics.emotion_distribution).map(([emotion, percentage]: [string, any]) => (
              <div key={emotion}>
                <div className="flex justify-between mb-2">
                  <span className="text-text-primary capitalize">{emotion}</span>
                  <span className="text-accent-gold">{percentage}%</span>
                </div>
                <div className="h-3 bg-primary-darker rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-accent-gold to-accent-gold-light"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Achievements */}
        <motion.div
          className="card-gold mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-2xl font-serif font-bold text-accent-gold mb-6">
            🏆 Achievements
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {metrics.achievements.map((achievement: any, index: number) => (
              <motion.div
                key={achievement.id}
                className={`p-4 rounded-lg border-2 ${
                  achievement.earned
                    ? 'border-accent-gold bg-accent-gold bg-opacity-10'
                    : 'border-gray-600 bg-gray-800 bg-opacity-50 opacity-60'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
              >
                <div className="flex items-start gap-3">
                  <div className="text-3xl">
                    {achievement.earned ? '🏅' : '🔒'}
                  </div>
                  <div>
                    <h4 className="font-bold text-accent-gold mb-1">{achievement.name}</h4>
                    <p className="text-sm text-text-secondary">{achievement.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Weekly Trend Chart */}
        <motion.div
          className="card-gold"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-2xl font-serif font-bold text-accent-gold mb-6">
            Weekly Trend
          </h3>
          <div className="flex items-end justify-between h-64 gap-2">
            {metrics.weekly_progress.map((day: any, index: number) => (
              <motion.div
                key={day.day}
                className="flex-1 flex flex-col items-center"
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                transition={{ delay: 0.5 + index * 0.1 }}
              >
                <div className="w-full flex flex-col gap-1 mb-2">
                  <motion.div
                    className="w-full bg-gradient-to-t from-accent-gold to-accent-gold-light rounded-t"
                    style={{ height: `${day.engagement * 2}px` }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                  />
                </div>
                <span className="text-sm text-text-secondary">{day.day}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Totoro Mascot for Calm Progress */}
      {metrics && (
        <CharacterMascot
          character="totoro"
          position="left"
          size="md"
          message={metrics.average_engagement > 80 ? "Excellent progress! 🌟" : "Keep going, you're doing great!"}
          showMessage={metrics.average_engagement > 80}
          animation="float"
        />
      )}

      {/* Milestone Celebration */}
      <CharacterReward
        show={showCelebration}
        onComplete={() => setShowCelebration(false)}
      />
    </div>
  )
}
