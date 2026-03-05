'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore, useSessionStore } from '@/stores'
import { EmotionCamera, EmotionGraph, FocusMeter, ReportsChart, CharacterMascot, CharacterReward, FastEmotionDetector } from '@/components'
import { apiClient } from '@/lib/api-client'
import { EmotionLog, AttentionLog } from '@/types'

export default function DashboardPage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [emotionLogs, setEmotionLogs] = useState<EmotionLog[]>([])
  const [attentionLogs, setAttentionLogs] = useState<AttentionLog[]>([])
  const [focusScore, setFocusScore] = useState(0)
  const [isLoadingSession, setIsLoadingSession] = useState(false)
  const [currentEmotion, setCurrentEmotion] = useState<string>('neutral')
  const [attentionScore, setAttentionScore] = useState<number>(0)
  const [showReward, setShowReward] = useState(false)
  const [milestoneReached, setMilestoneReached] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
  }, [user, router])

  const handleStartSession = async () => {
    setIsLoadingSession(true)
    try {
      const session = await apiClient.createSession(
        1, // dummy child id
        'Learning Session',
        'Interactive learning content',
        30
      )
      setSessionId(session.id)
      setEmotionLogs([])
      setAttentionLogs([])
    } catch (error) {
      console.error('Failed to create session:', error)
    } finally {
      setIsLoadingSession(false)
    }
  }

  const handleEmotionDetected = (emotion: string, confidence: number) => {
    const newLog: EmotionLog = {
      emotion: emotion as any,
      confidence,
      timestamp: new Date().toISOString(),
      session_id: sessionId!,
    }
    setEmotionLogs((prev) => [...prev.slice(-19), newLog])
  }

  const handleEndSession = async () => {
    if (!sessionId) return

    try {
      const engagementScore =
        emotionLogs.filter((e) => e.emotion === 'happy').length / (emotionLogs.length || 1)
      await apiClient.endSession(sessionId, engagementScore * 100)
      setSessionId(null)
    } catch (error) {
      console.error('Failed to end session:', error)
    }
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Welcome section */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-serif font-bold text-accent-gold mb-2">
            Welcome, {user?.full_name}
          </h1>
          <p className="text-text-secondary">Monitor emotion and attention in real-time</p>
        </motion.div>

        {!sessionId ? (
          // Session start
          <motion.div
            className="card-gold text-center py-12 mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-6xl mb-4">🎓</div>
            <h2 className="text-2xl font-serif font-bold text-text-primary mb-4">
              Start a Learning Session
            </h2>
            <p className="text-text-secondary mb-8 max-w-md mx-auto">
              Begin monitoring emotion and attention patterns during the learning process
            </p>
            <motion.button
              onClick={handleStartSession}
              disabled={isLoadingSession}
              className="btn-premium px-8 py-4 text-lg disabled:opacity-50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isLoadingSession ? 'Starting...' : '▶️ Start Session'}
            </motion.button>
          </motion.div>
        ) : (
          // Active session
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Session info */}
            <motion.div className="card-gold flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Active Session Duration</p>
                <p className="text-2xl font-bold text-accent-gold">Session active</p>
              </div>
              <motion.button
                onClick={handleEndSession}
                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                ⏹️ End Session
              </motion.button>
            </motion.div>

            {/* Emotion Camera */}
            <EmotionCamera sessionId={sessionId} onEmotionDetected={handleEmotionDetected} />

            {/* Analytics Row */}
            <div className="grid md:grid-cols-2 gap-8">
              {emotionLogs.length > 0 && (
                <EmotionGraph emotions={emotionLogs} />
              )}

              <FocusMeter
                score={focusScore}
                level={
                  emotionLogs.length > 0
                    ? emotionLogs[emotionLogs.length - 1].emotion as any
                    : 'neutral'
                }
              />
            </div>
          </motion.div>
        )}

        {/* Historical Data */}
        {emotionLogs.length > 5 && (
          <motion.div
            className="mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <ReportsChart
              title="Emotion Timeline"
              data={emotionLogs.map((log) => ({
                timestamp: new Date(log.timestamp).toLocaleTimeString(),
                value: log.confidence * 100,
              }))}
              type="line"
            />
          </motion.div>
        )}
      </div>

      {/* Character Mascots */}
      <CharacterMascot
        character="doraemon"
        position="left"
        size="md"
        message={attentionScore > 80 ? "Great focus! Keep it up!" : "Let's learn together!"}
        showMessage={attentionScore > 80}
        animation="float"
      />

      {currentEmotion === 'happy' && (
        <CharacterMascot
          character="shinchan"
          position="right"
          size="md"
          message="You're doing amazing! 🎉"
          showMessage={true}
          animation="bounce"
        />
      )}

      {/* Reward Animation */}
      <CharacterReward
        show={showReward}
        onComplete={() => setShowReward(false)}
      />
    </div>
  )
}
