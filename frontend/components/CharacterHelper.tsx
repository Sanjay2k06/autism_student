'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'

interface CharacterHelperProps {
  tips: string[]
  character?: 'shinchan' | 'doraemon' | 'pikachu'
}

const characterData = {
  shinchan: {
    image: 'https://i.pinimg.com/originals/35/91/2c/35912c67030bfc9f2c67c7e71dbddf65.png',
    color: 'from-yellow-400 to-orange-400',
    name: 'Shinchan',
  },
  doraemon: {
    image: 'https://i.pinimg.com/originals/6c/49/ab/6c49ab9b8f6c42e14b4b6df692bac64c.png',
    color: 'from-blue-400 to-cyan-400',
    name: 'Doraemon',
  },
  pikachu: {
    image: 'https://assets.pokemon.com/assets/cms2/img/pokedex/full/025.png',
    color: 'from-yellow-300 to-yellow-500',
    name: 'Pikachu',
  },
}

export default function CharacterHelper({ tips, character = 'doraemon' }: CharacterHelperProps) {
  const [currentTipIndex, setCurrentTipIndex] = useState(0)
  const [isExpanded, setIsExpanded] = useState(false)

  const charData = characterData[character]

  const nextTip = () => {
    setCurrentTipIndex((prev) => (prev + 1) % tips.length)
  }

  const prevTip = () => {
    setCurrentTipIndex((prev) => (prev - 1 + tips.length) % tips.length)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-primary-dark/50 to-primary-darker/50 backdrop-blur-sm rounded-2xl p-6 border-2 border-accent-gold/30 shadow-xl"
    >
      <div className="flex items-start gap-4">
        {/* Character avatar */}
        <motion.div
          className={`relative w-24 h-24 bg-gradient-to-br ${charData.color} rounded-full p-3 flex-shrink-0 shadow-lg`}
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <img
            src={charData.image}
            alt={charData.name}
            className="w-full h-full object-contain drop-shadow-lg"
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="50" font-size="60">🤖</text></svg>'
            }}
          />
        </motion.div>

        {/* Tips content */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-accent-gold flex items-center gap-2">
              💡 {charData.name}'s Tips
            </h3>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-sm text-text-secondary hover:text-accent-gold transition"
            >
              {isExpanded ? '▼ Less' : '▶ More'}
            </button>
          </div>

          {/* Current tip */}
          <motion.div
            key={currentTipIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-primary-dark/30 rounded-xl p-4 mb-3"
          >
            <p className="text-text-primary text-sm leading-relaxed">
              {tips[currentTipIndex]}
            </p>
          </motion.div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={prevTip}
                disabled={tips.length <= 1}
                className="px-3 py-1 bg-accent-gold/20 hover:bg-accent-gold/30 rounded-lg text-sm font-medium text-accent-gold transition disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← Prev
              </button>
              <button
                onClick={nextTip}
                disabled={tips.length <= 1}
                className="px-3 py-1 bg-accent-gold/20 hover:bg-accent-gold/30 rounded-lg text-sm font-medium text-accent-gold transition disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next →
              </button>
            </div>
            <span className="text-xs text-text-secondary">
              {currentTipIndex + 1} / {tips.length}
            </span>
          </div>

          {/* All tips (when expanded) */}
          {isExpanded && tips.length > 1 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-4 space-y-2"
            >
              {tips.map((tip, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-3 rounded-lg text-xs cursor-pointer transition ${
                    index === currentTipIndex
                      ? 'bg-accent-gold/30 border-2 border-accent-gold'
                      : 'bg-primary-dark/20 hover:bg-primary-dark/30'
                  }`}
                  onClick={() => setCurrentTipIndex(index)}
                >
                  <span className="font-bold text-accent-gold mr-2">#{index + 1}</span>
                  {tip}
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
