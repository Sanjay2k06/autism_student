'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

interface CharacterRewardProps {
  show: boolean
  onComplete?: () => void
}

const celebrationCharacters = [
  { emoji: '🎉', name: 'Party' },
  { emoji: '⭐', name: 'Star' },
  { emoji: '🎊', name: 'Confetti' },
  { emoji: '🏆', name: 'Trophy' },
  { emoji: '👏', name: 'Clap' },
  { emoji: '🌟', name: 'Sparkle' },
]

export default function CharacterReward({ show, onComplete }: CharacterRewardProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; emoji: string }>>([])

  useEffect(() => {
    if (show) {
      // Create celebration particles
      const newParticles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        emoji: celebrationCharacters[Math.floor(Math.random() * celebrationCharacters.length)].emoji,
      }))
      setParticles(newParticles)

      // Play celebration sound (optional)
      playSuccessSound()

      // Auto dismiss after 3 seconds
      const timer = setTimeout(() => {
        onComplete?.()
      }, 3000)

      return () => clearTimeout(timer)
    }
  }, [show, onComplete])

  const playSuccessSound = () => {
    // Using Web Audio API for success sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.value = 800
    oscillator.type = 'sine'
    gainNode.gain.value = 0.1

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.2)

    // Second tone
    setTimeout(() => {
      const osc2 = audioContext.createOscillator()
      const gain2 = audioContext.createGain()
      osc2.connect(gain2)
      gain2.connect(audioContext.destination)
      osc2.frequency.value = 1000
      osc2.type = 'sine'
      gain2.gain.value = 0.1
      osc2.start(audioContext.currentTime)
      osc2.stop(audioContext.currentTime + 0.3)
    }, 200)
  }

  if (!show) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onComplete}
    >
      {/* Celebration particles */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          initial={{ x: '50vw', y: '50vh', opacity: 1, scale: 0 }}
          animate={{
            x: `${particle.x}vw`,
            y: `${particle.y}vh`,
            opacity: 0,
            scale: [0, 1.5, 1, 0],
            rotate: [0, 360],
          }}
          transition={{ duration: 2, ease: 'easeOut' }}
          className="absolute text-4xl pointer-events-none"
        >
          {particle.emoji}
        </motion.div>
      ))}

      {/* Main reward display */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="bg-gradient-to-br from-accent-gold to-yellow-400 rounded-3xl p-8 shadow-2xl text-center"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 0.5, repeat: 3 }}
          className="text-8xl mb-4"
        >
          🎉
        </motion.div>
        <h2 className="text-4xl font-bold text-primary-dark mb-2">
          Amazing Work!
        </h2>
        <p className="text-xl text-primary-dark/80">
          You earned a reward! 🌟
        </p>
        
        {/* Character celebration */}
        <div className="flex justify-center gap-4 mt-6">
          <motion.img
            src="https://i.pinimg.com/originals/35/91/2c/35912c67030bfc9f2c67c7e71dbddf65.png"
            alt="Shinchan celebrating"
            className="w-20 h-20 object-contain"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 0.6, repeat: Infinity }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none'
            }}
          />
          <motion.img
            src="https://i.pinimg.com/originals/6c/49/ab/6c49ab9b8f6c42e14b4b6df692bac64c.png"
            alt="Doraemon celebrating"
            className="w-20 h-20 object-contain"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none'
            }}
          />
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-sm text-primary-dark/70 mt-4"
        >
          Click anywhere to continue
        </motion.p>
      </motion.div>
    </motion.div>
  )
}
