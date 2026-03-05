'use client'

import React from 'react'
import { motion } from 'framer-motion'

interface FocusMeterProps {
  score: number
  level: string
}

export function FocusMeter({ score, level }: FocusMeterProps) {
  const getLevelColor = (lvl: string) => {
    const colors: Record<string, string> = {
      focused: 'from-green-400 to-green-600',
      distracted: 'from-yellow-400 to-yellow-600',
      looking_away: 'from-orange-400 to-orange-600',
      fatigued: 'from-red-400 to-red-600',
    }
    return colors[lvl] || colors.focused
  }

  const getLevelEmoji = (lvl: string) => {
    const emojis: Record<string, string> = {
      focused: '👀',
      distracted: '🤔',
      looking_away: '🙈',
      fatigued: '😴',
    }
    return emojis[lvl] || emojis.focused
  }

  return (
    <motion.div
      className="card-gold"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-xl font-serif font-bold text-accent-gold mb-6">Focus Level</h3>

      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-text-secondary text-sm mb-1">Current Status</p>
          <p className="text-3xl font-bold text-text-primary flex items-center gap-2">
            {getLevelEmoji(level)}
            <span className="capitalize">{level.replace('_', ' ')}</span>
          </p>
        </div>
        <motion.div
          className={`text-4xl font-bold bg-gradient-to-r ${getLevelColor(level)} bg-clip-text text-transparent`}
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {score}%
        </motion.div>
      </div>

      {/* Circular progress */}
      <div className="relative w-40 h-40 mx-auto mb-6">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="rgba(200, 169, 126, 0.2)"
            strokeWidth="8"
          />

          {/* Progress circle */}
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={`url(#gradient-${level})`}
            strokeWidth="8"
            initial={{ strokeDashoffset: 282.7 }}
            animate={{ strokeDashoffset: 282.7 - (282.7 * score) / 100 }}
            transition={{ duration: 0.8 }}
            strokeDasharray="282.7"
            strokeLinecap="round"
          />

          <defs>
            <linearGradient id={`gradient-${level}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C8A97E" />
              <stop offset="100%" stopColor="#D4B483" />
            </linearGradient>
          </defs>
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold text-accent-gold">{score}</span>
        </div>
      </div>

      {/* Status indicator */}
      <div className="flex gap-2 justify-center">
        {[
          { label: 'Focused', color: 'bg-green-500' },
          { label: 'Distracted', color: 'bg-yellow-500' },
          { label: 'Away', color: 'bg-orange-500' },
          { label: 'Fatigued', color: 'bg-red-500' },
        ].map((item) => (
          <motion.div
            key={item.label}
            className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs ${
              item.label.toLowerCase().replace(' ', '_') === level
                ? `${item.color} text-white`
                : 'bg-primary-darker text-text-secondary'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${item.color}`} />
            {item.label}
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
