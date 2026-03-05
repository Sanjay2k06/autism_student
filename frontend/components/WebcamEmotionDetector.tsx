'use client'

import { useRef, useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface WebcamEmotionDetectorProps {
  sessionId: number | null
  onEmotionDetected: (emotion: string, confidence: number) => void
  isActive: boolean
}

export default function WebcamEmotionDetector({
  sessionId,
  onEmotionDetected,
  isActive
}: WebcamEmotionDetectorProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const [isDetecting, setIsDetecting] = useState(false)
  const [error, setError] = useState<string>('')
  const [currentEmotion, setCurrentEmotion] = useState<string>('neutral')
  const [confidence, setConfidence] = useState<number>(0)
  const [isCameraReady, setIsCameraReady] = useState(false)
  const [faceDetected, setFaceDetected] = useState<boolean>(true)
  const [isMirrored, setIsMirrored] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [detectionSpeed, setDetectionSpeed] = useState(1000) // milliseconds
  const [emotionHistory, setEmotionHistory] = useState<Array<{emotion: string, time: string}>>([])
  const [videoQuality, setVideoQuality] = useState<'sd' | 'hd' | 'fhd'>('hd')
  const happyConfidenceGate = 0.65

  const stopCamera = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null
    }

    setIsDetecting(false)
    setIsCameraReady(false)
  }

  // Start webcam
  const startCamera = async () => {
    try {
      setError('')
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Camera access failed. Please allow webcam permissions.')
        return
      }

      const resolutions = {
        sd: { width: 640, height: 480 },
        hd: { width: 1280, height: 720 },
        fhd: { width: 1920, height: 1080 }
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: resolutions[videoQuality].width },
          height: { ideal: resolutions[videoQuality].height },
          frameRate: { ideal: 30 }
        },
        audio: false
      })

      streamRef.current = mediaStream

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        await videoRef.current.play().catch(() => undefined)
        setIsCameraReady(true)
      }
    } catch (err: any) {
      console.error('Camera error:', err)
      setError('Camera access failed. Please allow webcam permissions.')
      stopCamera()
    }
  }

  // Capture frame and detect emotion
  const captureAndDetect = async () => {
    if (!videoRef.current || !canvasRef.current || !sessionId || !isCameraReady) return

    try {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')

      if (!context) return

      // Set canvas size to match video
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      // Draw current video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height)

      // Convert canvas to base64 (raw payload expected by backend)
      const frameData = canvas.toDataURL('image/jpeg', 0.7).split(',')[1]

      // Send to backend for emotion detection
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
      const response = await fetch(`${apiBase}/api/emotion/detect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          frame_data: frameData,
          session_id: sessionId,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const gatedEmotion = data.emotion === 'happy' && data.confidence < happyConfidenceGate
          ? 'neutral'
          : data.emotion
        setCurrentEmotion(gatedEmotion)
        setConfidence(data.confidence)
        setFaceDetected(data.face_detected !== false)
        onEmotionDetected(gatedEmotion, data.confidence)
        
        // Add to emotion history
        setEmotionHistory(prev => {
          const newEntry = {
            emotion: gatedEmotion,
            time: new Date().toLocaleTimeString()
          }
          return [...prev.slice(-9), newEntry] // Keep last 10 entries
        })
      }
    } catch (err) {
      console.error('Detection error:', err)
    }
  }

  // Start camera when active, stop on unmount/deactivate
  useEffect(() => {
    if (isActive) {
      startCamera()
    } else {
      stopCamera()
    }

    return () => {
      stopCamera()
    }
  }, [isActive])

  // Start continuous detection loop when camera and session are ready
  useEffect(() => {
    if (!isActive || !sessionId || !isCameraReady) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      setIsDetecting(false)
      return
    }

    setIsDetecting(true)
    captureAndDetect()

    intervalRef.current = setInterval(() => {
      captureAndDetect()
    }, detectionSpeed)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      setIsDetecting(false)
    }
  }, [isActive, sessionId, isCameraReady, detectionSpeed])

  // If not active and camera is not ready, don't render
  if (!isActive) {
    return (
      <div className="py-8 text-center text-text-secondary">
        <p>Waiting to start emotion detection session...</p>
      </div>
    )
  }

  const emotionEmoji: Record<string, string> = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    neutral: '😐',
    surprised: '😮',
    confused: '😕',
    calm: '😌',
    excited: '🤩'
  }

  const takeScreenshot = () => {
    if (!videoRef.current || !canvasRef.current) return
    
    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    context.drawImage(video, 0, 0)
    
    // Download screenshot
    const link = document.createElement('a')
    link.download = `emotion-${currentEmotion}-${Date.now()}.jpg`
    link.href = canvas.toDataURL('image/jpeg', 0.9)
    link.click()
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`card-gold mb-8 ${isFullscreen ? 'fixed inset-4 z-50 overflow-y-auto' : ''}`}
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-serif font-bold text-accent-gold">
          Live Emotion Detection
        </h2>
        <div className="flex gap-2">
          <motion.button
            onClick={toggleFullscreen}
            className="px-3 py-1 text-sm border border-accent-gold border-opacity-40 rounded-lg text-accent-gold hover:bg-accent-gold hover:bg-opacity-10"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isFullscreen ? '✕ Exit' : '⛶ Expand'}
          </motion.button>
        </div>
      </div>

      <div className={`grid ${isFullscreen ? 'lg:grid-cols-3' : 'md:grid-cols-2'} gap-6`}>
        {/* Video Feed */}
        <div>
          <div className="relative w-full aspect-video bg-primary-darker rounded-lg overflow-hidden border-2 border-accent-gold border-opacity-40">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover transition-transform duration-300"
              style={{ transform: isMirrored ? 'scaleX(-1)' : 'none' }}
            />

            {/* Quality indicator */}
            <div className="absolute top-4 left-4 bg-primary-dark bg-opacity-80 px-2 py-1 rounded text-xs text-accent-gold font-semibold">
              {videoQuality.toUpperCase()}
            </div>

            {isDetecting && (
              <div className="absolute top-4 right-4">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="w-3 h-3 bg-red-500 rounded-full"
                />
              </div>
            )}

            {!isCameraReady && !error && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-gold mx-auto mb-2"></div>
                  <p className="text-text-secondary text-sm">Starting camera...</p>
                </div>
              </div>
            )}

            {isCameraReady && !faceDetected && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-yellow-500 bg-opacity-90 px-6 py-3 rounded-lg shadow-lg"
              >
                <p className="text-primary-darker font-semibold text-sm flex items-center gap-2">
                  <span className="text-xl">👤</span>
                  Please show your face to the camera
                </p>
              </motion.div>
            )}
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 p-4 bg-red-500 bg-opacity-10 border border-red-500 rounded-lg"
            >
              <p className="text-red-400 text-sm">⚠️ {error}</p>
              <motion.button
                onClick={startCamera}
                className="mt-2 px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-semibold"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Retry
              </motion.button>
            </motion.div>
          )}

          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Detection Result */}
        <div className="flex flex-col justify-center items-center">
          <motion.div
            key={currentEmotion}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            {!faceDetected ? (
              <>
                <div className="text-8xl mb-4">👤</div>
                <h3 className="text-3xl font-serif font-bold text-yellow-500 mb-2">
                  No Face Detected
                </h3>
                <p className="text-text-secondary text-sm max-w-xs">
                  Please position your face in front of the camera for emotion detection
                </p>
              </>
            ) : (
              <>
                <div className="text-8xl mb-4">
                  {emotionEmoji[currentEmotion] || '😐'}
                </div>
                <h3 className="text-3xl font-serif font-bold text-accent-gold capitalize mb-2">
                  {currentEmotion}
                </h3>
            <div className="w-full bg-primary-darker rounded-full h-3 mb-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${confidence * 100}%` }}
                className="h-full bg-gradient-to-r from-accent-gold to-accent-gold-light"
              />
            </div>
            <p className="text-text-secondary">
              Confidence: <span className="font-semibold text-text-primary">{(confidence * 100).toFixed(1)}%</span>
            </p>
            {currentEmotion === 'neutral' && confidence < happyConfidenceGate && faceDetected && (
              <p className="text-xs text-yellow-500 mt-1">
                Confidence gate active: happy shown only at ≥ {(happyConfidenceGate * 100).toFixed(0)}%
              </p>
            )}

                {isDetecting && (
                  <motion.p
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="text-accent-gold text-sm mt-4"
                  >
                    • Detecting emotions...
                  </motion.p>
                )}
              </>
            )}
          </motion.div>
        </div>
      </div>

      {/* Emotion History (only in fullscreen) */}
      {isFullscreen && (
        <div className="space-y-4">
          <div className="card-dark p-4">
            <h3 className="text-lg font-serif font-bold text-accent-gold mb-3">Emotion History</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {emotionHistory.length === 0 ? (
                <p className="text-text-secondary text-sm text-center py-4">No detections yet</p>
              ) : (
                emotionHistory.slice().reverse().map((entry, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-primary-darker rounded text-sm">
                    <span className="flex items-center gap-2">
                      <span className="text-xl">{emotionEmoji[entry.emotion]}</span>
                      <span className="capitalize text-text-primary">{entry.emotion}</span>
                    </span>
                    <span className="text-text-secondary text-xs">{entry.time}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap gap-3 justify-center">
          <motion.button
            onClick={captureAndDetect}
            disabled={!isCameraReady || !sessionId}
            className="px-6 py-2 border border-accent-gold border-opacity-40 rounded-lg text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            📸 Detect Now
          </motion.button>
          
          <motion.button
            onClick={() => setIsMirrored(!isMirrored)}
            className="px-4 py-2 border border-accent-gold border-opacity-40 rounded-lg text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 transition font-semibold"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            🔄 {isMirrored ? 'Unflip' : 'Mirror'}
          </motion.button>

          <motion.button
            onClick={takeScreenshot}
            disabled={!isCameraReady}
            className="px-4 py-2 border border-accent-gold border-opacity-40 rounded-lg text-accent-gold hover:bg-accent-gold hover:bg-opacity-10 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            📷 Screenshot
          </motion.button>
          
          <motion.button
            onClick={stopCamera}
            className="px-6 py-2 border border-red-500 border-opacity-40 rounded-lg text-red-400 hover:bg-red-500 hover:bg-opacity-10 transition font-semibold"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            ⏹️ Stop Camera
          </motion.button>
        </div>

        {/* Detection Speed Control */}
        <div className="card-dark p-4">
          <label className="block text-sm font-semibold text-text-primary mb-2">
            Detection Speed: {detectionSpeed / 1000}s
          </label>
          <input
            type="range"
            min="1000"
            max="10000"
            step="1000"
            value={detectionSpeed}
            onChange={(e) => setDetectionSpeed(Number(e.target.value))}
            className="w-full h-2 bg-primary-darker rounded-lg appearance-none cursor-pointer accent-accent-gold"
          />
          <div className="flex justify-between text-xs text-text-secondary mt-1">
            <span>Fast (1s)</span>
            <span>Moderate (5s)</span>
            <span>Slow (10s)</span>
          </div>
        </div>

        {/* Video Quality Control */}
        <div className="card-dark p-4">
          <label className="block text-sm font-semibold text-text-primary mb-2">
            Video Quality
          </label>
          <div className="flex gap-2">
            {(['sd', 'hd', 'fhd'] as const).map((quality) => (
              <button
                key={quality}
                onClick={() => {
                  setVideoQuality(quality)
                  if (isCameraReady) {
                    stopCamera()
                    setTimeout(() => startCamera(), 500)
                  }
                }}
                className={`flex-1 py-2 rounded-lg font-semibold text-sm transition ${
                  videoQuality === quality
                    ? 'bg-accent-gold text-primary-dark'
                    : 'bg-primary-darker text-text-secondary hover:bg-primary-dark'
                }`}
              >
                {quality === 'sd' && '480p'}
                {quality === 'hd' && '720p'}
                {quality === 'fhd' && '1080p'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="mt-6 p-4 glass rounded-lg border border-accent-gold border-opacity-20">
        <p className="text-text-secondary text-sm text-center">
          💡 <span className="text-text-primary font-semibold">Tip:</span> Position your face in the center of the frame for best results. 
          Emotions are detected automatically every 1 second.
        </p>
      </div>
    </motion.div>
  )
}
