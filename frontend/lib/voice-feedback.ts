// Voice Feedback System using Web Speech API
export class VoiceFeedbackSystem {
  private synth: SpeechSynthesis | null = null
  private voices: SpeechSynthesisVoice[] = []
  private enabled: boolean = true

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis
      this.loadVoices()
      
      // Reload voices when they change
      if (this.synth) {
        this.synth.onvoiceschanged = () => {
          this.loadVoices()
        }
      }
    }
  }

  private loadVoices() {
    if (this.synth) {
      this.voices = this.synth.getVoices()
    }
  }

  speak(text: string, emotion: string = 'neutral') {
    if (!this.synth || !this.enabled) return

    // Cancel any ongoing speech
    this.synth.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    
    // Configure voice based on emotion
    const voiceConfig = this.getVoiceConfig(emotion)
    utterance.rate = voiceConfig.rate
    utterance.pitch = voiceConfig.pitch
    utterance.volume = voiceConfig.volume

    // Use a pleasant voice if available
    const preferredVoice = this.voices.find(
      voice => voice.lang.startsWith('en') && voice.name.includes('Female')
    )
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    this.synth.speak(utterance)
  }

  private getVoiceConfig(emotion: string) {
    const configs: Record<string, { rate: number; pitch: number; volume: number }> = {
      angry: { rate: 0.9, pitch: 0.8, volume: 0.9 },
      sad: { rate: 0.85, pitch: 0.9, volume: 0.8 },
      happy: { rate: 1.1, pitch: 1.2, volume: 1.0 },
      excited: { rate: 1.2, pitch: 1.3, volume: 1.0 },
      calm: { rate: 0.9, pitch: 1.0, volume: 0.8 },
      neutral: { rate: 1.0, pitch: 1.0, volume: 0.9 }
    }

    return configs[emotion] || configs.neutral
  }

  stop() {
    if (this.synth) {
      this.synth.cancel()
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    if (!enabled) {
      this.stop()
    }
  }

  async getEmotionFeedback(emotion: string, context: string = ''): Promise<string> {
    // Call backend for AI-generated feedback
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/courses/voice-feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emotion, context })
      })
      const data = await response.json()
      return data.text
    } catch (error) {
      // Fallback responses
      const fallbacks: Record<string, string> = {
        angry: "I understand you're feeling frustrated. Let's take a break together.",
        sad: "It's okay to feel sad. I'm here to help you.",
        confused: "That's okay! Let's try this in a different way.",
        happy: "I'm so glad you're enjoying this!",
        surprised: "That was surprising! Let's explore more.",
        neutral: "You're doing great. Keep going!"
      }
      return fallbacks[emotion] || fallbacks.neutral
    }
  }
}

// Singleton instance
export const voiceFeedback = new VoiceFeedbackSystem()
