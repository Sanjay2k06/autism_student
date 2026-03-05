import clsx, { ClassValue } from 'clsx'

export function cn(...classes: ClassValue[]) {
  return clsx(classes)
}

export function getEmotionColor(emotion: string): string {
  const colors: Record<string, string> = {
    happy: 'from-green-400 to-green-600',
    sad: 'from-blue-400 to-blue-600',
    angry: 'from-red-400 to-red-600',
    neutral: 'from-gray-400 to-gray-600',
    confused: 'from-yellow-400 to-yellow-600',
    surprised: 'from-purple-400 to-purple-600',
  }
  return colors[emotion] || colors.neutral
}

export function getAttentionColor(attention: string): string {
  const colors: Record<string, string> = {
    focused: 'from-green-400 to-green-600',
    distracted: 'from-yellow-400 to-yellow-600',
    looking_away: 'from-orange-400 to-orange-600',
    fatigued: 'from-red-400 to-red-600',
  }
  return colors[attention] || colors.neutral
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatTime(date: string | Date): string {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function calculateEngagementScore(emotionData: any[], attentionData: any[]): number {
  if (emotionData.length === 0 || attentionData.length === 0) return 0

  const happyCount = emotionData.filter(e => e.emotion === 'happy').length
  const focusedCount = attentionData.filter(a => a.attention_level === 'focused').length

  const emotionScore = (happyCount / emotionData.length) * 50
  const focusScore = (focusedCount / attentionData.length) * 50

  return Math.round(emotionScore + focusScore)
}
