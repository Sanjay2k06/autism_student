'use client'

import React from 'react'
import { motion } from 'framer-motion'

interface EmotionGraphProps {
  emotions: Array<{
    emotion: string
    timestamp: string
    confidence: number
  }>
}

export function EmotionGraph({ emotions }: EmotionGraphProps) {
  const emotionCounts: Record<string, number> = {}
  emotions.forEach((e) => {
    emotionCounts[e.emotion] = (emotionCounts[e.emotion] || 0) + 1
  })

  const totalEmotions = emotions.length || 1
  const emotionEmojis: Record<string, string> = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    neutral: '😐',
    confused: '😕',
    surprised: '😲',
  }

  const emotionColors: Record<string, string> = {
    happy: 'from-green-400 to-green-600',
    sad: 'from-blue-400 to-blue-600',
    angry: 'from-red-400 to-red-600',
    neutral: 'from-gray-400 to-gray-600',
    confused: 'from-yellow-400 to-yellow-600',
    surprised: 'from-purple-400 to-purple-600',
  }

  return (
    <motion.div
      className="card-gold"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-xl font-serif font-bold text-accent-gold mb-6">Emotion Distribution</h3>

      <div className="space-y-4">
        {Object.entries(emotionCounts).map(([emotion, count], idx) => {
          const percentage = (count / totalEmotions) * 100

          return (
            <motion.div
              key={emotion}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{emotionEmojis[emotion]}</span>
                <span className="capitalize text-text-primary font-semibold">{emotion}</span>
                <span className="ml-auto text-accent-gold font-bold">{Math.round(percentage)}%</span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-primary-darker rounded-full h-2 overflow-hidden">
                <motion.div
                  className={`h-full bg-gradient-to-r ${emotionColors[emotion]}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, delay: idx * 0.1 }}
                />
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Timeline */}
      <div className="mt-8 pt-6 border-t border-accent-gold border-opacity-20">
        <p className="text-text-secondary text-sm mb-4">Recent Emotions</p>
        <div className="flex gap-2 flex-wrap">
          {emotions.slice(-10).map((e, idx) => (
            <motion.div
              key={idx}
              className="w-10 h-10 rounded-full flex items-center justify-center text-lg bg-primary-darker border border-accent-gold border-opacity-30"
              whileHover={{ scale: 1.2 }}
              title={`${e.emotion} - ${new Date(e.timestamp).toLocaleTimeString()}`}
            >
              {emotionEmojis[e.emotion]}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
