'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { useState, useEffect } from 'react'

interface CharacterMascotProps {
  character: 'shinchan' | 'doraemon' | 'pikachu' | 'totoro' | 'nobita' | 'dorami' | 'naruto' | 'goku' | 'sonic' | 'mickey' | 'elmo' | 'SpongeBob' | 'bugsbunny' | 'hellokitty' | 'winniepooh' | 'po' | 'stitch' | 'peppapig' | 'minions' | 'dory' | 'garfield' | 'scoobydoo' | 'simba' | 'woody' | 'olaf' | 'mcqueen' | 'dumbo' | 'tigger' | 'eeyore' | 'bambi' | 'cinderella' | 'nemo' | 'jasmine' | 'belle' | 'rapunzel' | 'buzz' | 'remy' | 'wallE' | 'paddington' | 'paddingtonbear' | 'manny'
  position?: 'left' | 'right' | 'center'
  size?: 'sm' | 'md' | 'lg'
  message?: string
  showMessage?: boolean
  animation?: 'float' | 'bounce' | 'wave' | 'none'
}

const characterImages = {
  shinchan: 'https://i.pinimg.com/originals/35/91/2c/35912c67030bfc9f2c67c7e71dbddf65.png',
  doraemon: 'https://i.pinimg.com/originals/6c/49/ab/6c49ab9b8f6c42e14b4b6df692bac64c.png',
  pikachu: 'https://assets.pokemon.com/assets/cms2/img/pokedex/full/025.png',
  totoro: 'https://i.pinimg.com/originals/f1/5e/28/f15e28e8e3e3e5e7e4f9b4a7f2b8d9c3.png',
  nobita: 'https://i.pinimg.com/originals/45/3e/12/453e1245de8c45e8e9f9a8d7c6b5e4f3.png',
  dorami: 'https://i.pinimg.com/originals/8a/7d/3f/8a7d3f923e8d4e8a9f8b7c6d5e4a3b2c.png',
  naruto: 'https://i.pinimg.com/originals/8b/e5/b8/8be5b87b34f1e53e9f89b7c6d5e4f3a2.png',
  goku: 'https://i.pinimg.com/originals/c8/3f/1e/c83f1e92a7b3c4d5e6f7a8b9c0d1e2f3.png',
  sonic: 'https://i.pinimg.com/originals/2a/3b/4c/2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d.png',
  mickey: 'https://i.pinimg.com/originals/4d/5e/6f/4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s.png',
  elmo: 'https://i.pinimg.com/originals/5e/6f/7g/5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t.png',
  SpongeBob: 'https://i.pinimg.com/originals/6f/7g/8h/6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t1u.png',
  bugsbunny: 'https://i.pinimg.com/originals/d5/4e/a9/d54ea95b9e4f8d6c5a3b2e1f0a9b8c7d.png',
  hellokitty: 'https://i.pinimg.com/originals/e6/5f/ba/e65fba0c1d2e3f4a5b6c7d8e9f0a1b2c.png',
  winniepooh: 'https://i.pinimg.com/originals/f7/6g/cb/f76gcb1d2e3f4a5b6c7d8e9f0a1b2c3d.png',
  po: 'https://i.pinimg.com/originals/a8/7h/dc/a87hdc2e3f4a5b6c7d8e9f0a1b2c3d4e.png',
  stitch: 'https://i.pinimg.com/originals/b9/8i/ed/b98ied3f4a5b6c7d8e9f0a1b2c3d4e5f.png',
  peppapig: 'https://i.pinimg.com/originals/ca/9j/fe/ca9jfe4g5h6i7j8k9l0m1n2o3p4q5r6s.png',
  minions: 'https://i.pinimg.com/originals/db/ak/gf/dbakgf5h6i7j8k9l0m1n2o3p4q5r6s7t.png',
  dory: 'https://i.pinimg.com/originals/ec/bl/hg/ecblhg6i7j8k9l0m1n2o3p4q5r6s7t8u.png',
  garfield: 'https://i.pinimg.com/originals/fd/cm/ih/fdcmih7j8k9l0m1n2o3p4q5r6s7t8u9v.png',
  scoobydoo: 'https://i.pinimg.com/originals/ge/dn/ji/gedniji8k9l0m1n2o3p4q5r6s7t8u9v0w.png',
  simba: 'https://i.pinimg.com/originals/hf/eo/kj/hfeokj9l0m1n2o3p4q5r6s7t8u9v0w1x.png',
  woody: 'https://i.pinimg.com/originals/ig/fp/lk/igfplk0m1n2o3p4q5r6s7t8u9v0w1x2y.png',
  olaf: 'https://i.pinimg.com/originals/jh/gq/ml/jhgqml1n2o3p4q5r6s7t8u9v0w1x2y3z.png',
  mcqueen: 'https://i.pinimg.com/originals/ki/hr/nm/kihrm2o3p4q5r6s7t8u9v0w1x2y3z4a.png',
  dumbo: 'https://i.pinimg.com/originals/lj/is/on/ljison3p4q5r6s7t8u9v0w1x2y3z4a5b.png',
  tigger: 'https://i.pinimg.com/originals/mk/jt/po/mkjtpo4q5r6s7t8u9v0w1x2y3z4a5b6c.png',
  eeyore: 'https://i.pinimg.com/originals/nl/ku/qp/nlkuqp5r6s7t8u9v0w1x2y3z4a5b6c7d.png',
  bambi: 'https://i.pinimg.com/originals/om/lv/rq/omlvrq6s7t8u9v0w1x2y3z4a5b6c7d8e.png',
  cinderella: 'https://i.pinimg.com/originals/pn/mw/sr/pnmwsr7t8u9v0w1x2y3z4a5b6c7d8e9f.png',
  nemo: 'https://i.pinimg.com/originals/qo/nx/ts/qonxts8u9v0w1x2y3z4a5b6c7d8e9f0g.png',
  jasmine: 'https://i.pinimg.com/originals/rp/oy/ut/rpoyut9v0w1x2y3z4a5b6c7d8e9f0g1h.png',
  belle: 'https://i.pinimg.com/originals/sq/pz/vu/sqpzvu0w1x2y3z4a5b6c7d8e9f0g1h2i.png',
  rapunzel: 'https://i.pinimg.com/originals/tr/qa/wv/trqawv1x2y3z4a5b6c7d8e9f0g1h2i3j.png',
  buzz: 'https://i.pinimg.com/originals/us/rb/xw/usrbxw2y3z4a5b6c7d8e9f0g1h2i3j4k.png',
  remy: 'https://i.pinimg.com/originals/vt/sc/yx/vtscyx3z4a5b6c7d8e9f0g1h2i3j4k5l.png',
  wallE: 'https://i.pinimg.com/originals/wu/td/zy/wutdzy4a5b6c7d8e9f0g1h2i3j4k5l6m.png',
  paddington: 'https://i.pinimg.com/originals/xv/ue/az/xvueaz5b6c7d8e9f0g1h2i3j4k5l6m7n.png',
  paddingtonbear: 'https://i.pinimg.com/originals/yw/vf/ba/ywvfba6c7d8e9f0g1h2i3j4k5l6m7n8o.png',
  manny: 'https://i.pinimg.com/originals/zx/wg/cb/zxwgcb7d8e9f0g1h2i3j4k5l6m7n8o9p.png',
}

const characterMessages = {
  shinchan: [
    "Let's learn together! 🎉",
    "You're doing great!",
    "Action Kamen says hello!",
    "Time for fun learning!",
  ],
  doraemon: [
    "I have a gadget for that!",
    "Don't worry, I'll help you!",
    "Let's explore together!",
    "You can do it!",
  ],
  pikachu: [
    "Pika Pika! ⚡",
    "You're amazing!",
    "Let's go on an adventure!",
    "Pikachu believes in you!",
  ],
  totoro: [
    "Stay calm and learn! 🌿",
    "Nature is beautiful!",
    "Take your time!",
    "You're special!",
  ],
  nobita: [
    "I'm learning too!",
    "Let's study together!",
    "We can do this!",
    "Friends help each other!",
  ],
  dorami: [
    "I'm here to help!",
    "You're so smart!",
    "Let's have fun!",
    "Learning is exciting!",
  ],
}

const sizeClasses = {
  sm: 'w-16 h-16',
  md: 'w-24 h-24',
  lg: 'w-32 h-32',
}

const animationClasses = {
  float: { y: [0, -10, 0], transition: { duration: 2, repeat: Infinity } },
  bounce: { y: [0, -20, 0], transition: { duration: 1, repeat: Infinity } },
  wave: { rotate: [0, 10, -10, 0], transition: { duration: 2, repeat: Infinity } },
  none: {},
}

export default function CharacterMascot({
  character,
  position = 'right',
  size = 'md',
  message,
  showMessage = false,
  animation = 'float',
}: CharacterMascotProps) {
  const [isMessageVisible, setIsMessageVisible] = useState(false)
  const [currentMessage, setCurrentMessage] = useState(message || '')
  const animations = animationClasses

  useEffect(() => {
    if (!message && characterMessages[character]) {
      const messages = characterMessages[character] || ["Hi there!"]
      const randomMessage = messages[Math.floor(Math.random() * messages.length)]
      setCurrentMessage(randomMessage)
    } else {
      setCurrentMessage(message || "Hello!")
    }
  }, [character, message])

  useEffect(() => {
    if (showMessage) {
      setIsMessageVisible(true)
      const timer = setTimeout(() => {
        setIsMessageVisible(false)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [showMessage])

  const positionClasses = {
    left: 'left-4',
    right: 'right-4',
    center: 'left-1/2 -translate-x-1/2',
  }

  return (
    <motion.div
      className={`fixed bottom-4 ${positionClasses[position]} z-50 flex flex-col items-center`}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1, ...animations[animation] }}
      transition={{ duration: 0.5 }}
    >
      {/* Speech Bubble */}
      {isMessageVisible && currentMessage && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="mb-3 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-2xl shadow-lg border-2 border-accent-gold max-w-[200px] relative"
        >
          <p className="text-sm font-medium text-primary-dark text-center">
            {currentMessage}
          </p>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-accent-gold"></div>
        </motion.div>
      )}

      {/* Character */}
      <motion.div
        className={`${sizeClasses[size]} relative cursor-pointer hover-scale`}
        onClick={() => setIsMessageVisible(!isMessageVisible)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <div className="relative w-full h-full bg-gradient-to-br from-accent-gold/20 to-accent-gold/40 rounded-full p-2 shadow-lg animate-pulse-glow">
          <img
            src={characterImages[character]}
            alt={character}
            className="w-full h-full object-contain drop-shadow-lg"
            onError={(e) => {
              // Fallback to emoji if image fails to load
              const target = e.target as HTMLImageElement
              target.style.display = 'none'
              const parent = target.parentElement
              if (parent) {
                parent.innerHTML = '<div class="text-4xl">🐱</div>'
              }
            }}
          />
        </div>
      </motion.div>

      {/* Interaction hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="mt-2 text-xs text-text-secondary text-center"
      >
        Click me! 👆
      </motion.div>
    </motion.div>
  )
}

