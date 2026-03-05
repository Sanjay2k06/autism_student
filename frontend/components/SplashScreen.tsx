'use client'

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      onComplete()
    }, 3000)

    return () => clearTimeout(timer)
  }, [onComplete])

  if (!isVisible) return null

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-gradient-dark flex items-center justify-center overflow-hidden"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Neural network animation */}
      <div className="absolute inset-0 opacity-20">
        <svg className="w-full h-full" viewBox="0 0 1000 1000">
          <defs>
            <linearGradient id="neuralGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C8A97E" />
              <stop offset="100%" stopColor="#D4B483" />
            </linearGradient>
          </defs>
          
          {/* Animated neural lines */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.circle
                key={`node-${i}`}
                cx={200 + i * 150}
                cy={500}
                r="20"
                fill="url(#neuralGradient)"
                animate={{
                  boxShadow: [
                    '0 0 10px #C8A97E',
                    '0 0 30px #C8A97E',
                    '0 0 10px #C8A97E',
                  ],
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.2,
                  repeat: Infinity,
                }}
              />
            ))}
          </motion.g>

          <motion.g
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, delay: 0.5 }}
          >
            {[0, 1, 2, 3].map((i) => (
              <line
                key={`line-${i}`}
                x1={200 + i * 150}
                y1={500}
                x2={200 + (i + 1) * 150}
                y2={500}
                stroke="url(#neuralGradient)"
                strokeWidth="2"
              />
            ))}
          </motion.g>
        </svg>
      </div>

      {/* Content */}
      <motion.div
        className="relative z-10 text-center"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        {/* Logo with glow */}
        <motion.div
          className="mb-8"
          animate={{
            textShadow: [
              '0 0 20px rgba(200, 169, 126, 0.5)',
              '0 0 40px rgba(200, 169, 126, 0.8)',
              '0 0 20px rgba(200, 169, 126, 0.5)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="text-6xl font-serif font-bold text-accent-gold mb-4">🧠</div>
        </motion.div>

        {/* Main text */}
        <motion.h1
          className="text-4xl md:text-5xl font-serif font-bold text-text-primary mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          Brain-Behavior Smart Learning System
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="text-xl text-text-secondary max-w-md mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          AI-Powered Emotional Intelligence for Autism Learning
        </motion.p>

        {/* Loading animation */}
        <motion.div
          className="flex justify-center gap-2 mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-3 h-3 rounded-full bg-accent-gold"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [1, 0.5, 1],
              }}
              transition={{
                duration: 1.5,
                delay: i * 0.2,
                repeat: Infinity,
              }}
            />
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
