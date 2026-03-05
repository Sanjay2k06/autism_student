'use client'

import { useRef, useEffect, useState } from 'react'

interface HiddenEmotionDetectorProps {
  sessionId: number | null
  onEmotionDetected?: (emotion: string, confidence: number) => void
  isActive: boolean
}

export default function HiddenEmotionDetector({
  sessionId,
  onEmotionDetected,
  isActive
}: HiddenEmotionDetectorProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [detectionInterval, setDetectionInterval] = useState<NodeJS.Timeout | null>(null)
  const [isCameraReady, setIsCameraReady] = useState(false)

  // Start webcam silently
  const startCamera = async () => {
    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints)
      setStream(mediaStream)

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play()
          setIsCameraReady(true)
        }
      }
    } catch (err: any) {
      console.error('Camera error:', err)
      // Silently handle errors - don't show to user
    }
  }

  // Stop webcam
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
      setIsCameraReady(false)
    }
    
    if (detectionInterval) {
      clearInterval(detectionInterval)
      setDetectionInterval(null)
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

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      const frameData = canvas.toDataURL('image/jpeg', 0.7)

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
        if (onEmotionDetected) {
          onEmotionDetected(data.emotion, data.confidence)
        }
      }
    } catch (err) {
      console.error('Detection error:', err)
    }
  }

  // Start detection when isActive
  useEffect(() => {
    if (isActive && sessionId && isCameraReady) {
      // Detect emotion every 1 second
      const interval = setInterval(() => {
        captureAndDetect()
      }, 1000)
      
      setDetectionInterval(interval)

      return () => {
        clearInterval(interval)
      }
    } else {
      if (detectionInterval) {
        clearInterval(detectionInterval)
        setDetectionInterval(null)
      }
    }
  }, [isActive, sessionId, isCameraReady])

  // Start camera when isActive changes
  useEffect(() => {
    if (isActive && !isCameraReady) {
      startCamera()
    } else if (!isActive) {
      stopCamera()
    }

    return () => {
      if (!isActive) {
        stopCamera()
      }
    }
  }, [isActive])

  // Return hidden video element - no UI displayed
  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{ display: 'none' }}
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </>
  )
}
