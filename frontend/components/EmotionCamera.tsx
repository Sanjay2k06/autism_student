'use client'

import { useRef, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { apiClient } from '@/lib/api-client'
import { voiceFeedback } from '@/lib/voice-feedback'

interface EmotionCameraProps {
  sessionId: number
  onEmotionDetected?: (emotion: string, confidence: number) => void
}

export function EmotionCamera({ sessionId, onEmotionDetected }: EmotionCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isRunning, setIsRunning] = useState(true)
  const [currentEmotion, setCurrentEmotion] = useState<string>('neutral')
  const [confidence, setConfidence] = useState<number>(0)
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [cameraError, setCameraError] = useState<string>('')
  const [faceDetected, setFaceDetected] = useState<boolean>(true)
  const [isMirrored, setIsMirrored] = useState(true)
  const [videoQuality, setVideoQuality] = useState<'sd' | 'hd'>('hd')
  const lastEmotionRef = useRef<string>('')
  const emotionCountRef = useRef<number>(0)

  useEffect(() => {
    if (!isRunning) return

    let localStream: MediaStream | null = null

    const startCamera = async () => {
      try {
        setCameraError('')

        const resolutions = {
          sd: { width: 640, height: 480 },
          hd: { width: 1280, height: 720 }
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: resolutions[videoQuality].width },
            height: { ideal: resolutions[videoQuality].height },
            frameRate: { ideal: 30 }
          },
          audio: false,
        })

        localStream = stream

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => undefined)
        }
      } catch (error) {
        console.error('Camera error:', error)
        setCameraError('Camera access failed. Please allow webcam permissions.')
      }
    }

    startCamera()

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop())
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
    }
  }, [isRunning, videoQuality])

  useEffect(() => {
    if (!isRunning || !videoRef.current || !canvasRef.current) return

    const interval = setInterval(async () => {
      const canvas = canvasRef.current!
      const video = videoRef.current!
      const ctx = canvas.getContext('2d')

      if (!ctx) return

      // Ensure video has dimensions before drawing
      if (!video.videoWidth || !video.videoHeight) return

      // Set canvas size to match video
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
      }

      // Draw video frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      // Convert to base64 (strip header when sending)
      const imageData = canvas.toDataURL('image/jpeg', 0.7)
      const base64 = imageData.split(',')[1]

      try {
        const result = await apiClient.detectEmotion(base64, sessionId)
        setCurrentEmotion(result.emotion)
        setConfidence(result.confidence)
        setFaceDetected(result.face_detected !== false)

        if (onEmotionDetected) {
          onEmotionDetected(result.emotion, result.confidence)
        }

        // Voice feedback for emotional support
        if (voiceEnabled && result.emotion !== lastEmotionRef.current) {
          emotionCountRef.current = 1
          lastEmotionRef.current = result.emotion
        } else if (result.emotion === lastEmotionRef.current) {
          emotionCountRef.current++
        }

        // Trigger voice feedback if emotion persists
        if (voiceEnabled && emotionCountRef.current === 3 && ['angry', 'sad', 'confused'].includes(result.emotion)) {
          const feedbackText = await voiceFeedback.getEmotionFeedback(result.emotion)
          voiceFeedback.speak(feedbackText, result.emotion)
          emotionCountRef.current = 0  // Reset counter
        }
      } catch (error) {
        console.error('Emotion detection error:', error)
      }
    }, 500) // Process every 500ms

    return () => clearInterval(interval)
  }, [isRunning, sessionId, onEmotionDetected, voiceEnabled])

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

  const takeScreenshot = () => {
    if (!videoRef.current || !canvasRef.current) return
    
    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    ctx.drawImage(video, 0, 0)
    
    const link = document.createElement('a')
    link.download = `emotion-snapshot-${Date.now()}.jpg`
    link.href = canvas.toDataURL('image/jpeg', 0.9)
    link.click()
  }

  return (
    <motion.div
      className="w-full max-w-2xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="card-gold relative">
        {/* Video */}
        <div className="relative rounded-lg overflow-hidden mb-6 bg-primary-darker">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-auto transition-transform duration-300"
            style={{ display: isRunning ? 'block' : 'none', transform: isMirrored ? 'scaleX(-1)' : 'none' }}
          />
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className="hidden"
          />

          {cameraError && (
            <div className="w-full aspect-video flex items-center justify-center text-red-400">
              <span>{cameraError}</span>
            </div>
          )}

          {!cameraError && !isRunning && (
            <div className="w-full aspect-video flex items-center justify-center text-text-secondary">
              <span>Camera will start when enabled</span>
            </div>
          )}

          {isRunning && !faceDetected && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-yellow-500 bg-opacity-95 px-6 py-3 rounded-lg shadow-lg z-10"
            >
              <p className="text-primary-darker font-semibold text-sm flex items-center gap-2">
                <span className="text-xl">👤</span>
                Please show your face to the camera
              </p>
            </motion.div>
          )}
        </div>

        {/* Emotion display */}
        <div className="grid grid-cols-2 gap-6">
          <motion.div
            className={`p-6 rounded-lg bg-gradient-to-r ${emotionColors[currentEmotion] || emotionColors.neutral} bg-opacity-20 border border-current`}
            animate={{
              scale: [1, 1.02, 1],
            }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <div className="text-center">
              <div className="text-5xl mb-2">{emotionEmojis[currentEmotion] || emotionEmojis.neutral}</div>
              <p className="text-text-secondary text-sm mb-1">Current Emotion</p>
              <p className="font-serif font-bold text-lg text-text-primary capitalize">{currentEmotion}</p>
            </div>
          </motion.div>

          {/* Confidence */}
          <motion.div
            className="p-6 rounded-lg bg-accent-gold bg-opacity-10 border border-accent-gold border-opacity-30"
            animate={{
              scale: [1, 1.02, 1],
            }}
            transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
          >
            <div className="text-center">
              <p className="text-text-secondary text-sm mb-2">Confidence</p>
              <div className="text-4xl font-bold text-accent-gold mb-2">
                {(confidence * 100).toFixed(1)}%
              </div>
              <div className="w-full bg-primary-dark rounded-full h-2 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-gold"
                  initial={{ width: 0 }}
                  animate={{ width: `${confidence * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Control buttons */}
        <div className="space-y-3 mt-6">
          <div className="flex gap-3">
            <motion.button
              onClick={() => setIsRunning(!isRunning)}
              className={`flex-1 py-3 rounded-lg font-semibold transition ${
                isRunning
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'btn-premium'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isRunning ? '⏹️ Stop Detection' : '▶️ Start Detection'}
            </motion.button>
            
            <motion.button
              onClick={() => {
                setVoiceEnabled(!voiceEnabled)
                voiceFeedback.setEnabled(!voiceEnabled)
              }}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                voiceEnabled
                  ? 'bg-accent-gold text-primary-dark'
                  : 'bg-primary-darker text-text-secondary'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {voiceEnabled ? '🔊 Voice On' : '🔇 Voice Off'}
            </motion.button>
          </div>

          <div className="flex gap-3">
            <motion.button
              onClick={() => setIsMirrored(!isMirrored)}
              disabled={!isRunning}
              className="flex-1 py-2 border border-accent-gold border-opacity-40 rounded-lg text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              🔄 {isMirrored ? 'Unflip' : 'Mirror'}
            </motion.button>

            <motion.button
              onClick={takeScreenshot}
              disabled={!isRunning}
              className="flex-1 py-2 border border-accent-gold border-opacity-40 rounded-lg text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              📷 Screenshot
            </motion.button>
          </div>

          {/* Quality Control */}
          <div className="card-dark p-3">
            <label className="block text-xs font-semibold text-text-primary mb-2">
              Video Quality
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setVideoQuality('sd')}
                className={`flex-1 py-1.5 rounded text-sm font-semibold transition ${
                  videoQuality === 'sd'
                    ? 'bg-accent-gold text-primary-dark'
                    : 'bg-primary-darker text-text-secondary hover:bg-primary-dark'
                }`}
              >
                480p
              </button>
              <button
                onClick={() => setVideoQuality('hd')}
                className={`flex-1 py-1.5 rounded text-sm font-semibold transition ${
                  videoQuality === 'hd'
                    ? 'bg-accent-gold text-primary-dark'
                    : 'bg-primary-darker text-text-secondary hover:bg-primary-dark'
                }`}
              >
                720p
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
