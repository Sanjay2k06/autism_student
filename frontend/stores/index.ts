import { create } from 'zustand'
import { User, Child, LearningSession } from '@/types'

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  error: string | null
  setUser: (user: User) => void
  setToken: (token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  logout: () => set({ user: null, token: null }),
}))

interface SessionState {
  currentSession: LearningSession | null
  sessions: LearningSession[]
  isLoading: boolean
  error: string | null
  setCurrentSession: (session: LearningSession) => void
  setSessions: (sessions: LearningSession[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useSessionStore = create<SessionState>((set) => ({
  currentSession: null,
  sessions: [],
  isLoading: false,
  error: null,
  setCurrentSession: (session) => set({ currentSession: session }),
  setSessions: (sessions) => set({ sessions }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}))

interface ChildState {
  selectedChild: Child | null
  children: Child[]
  isLoading: boolean
  setSelectedChild: (child: Child) => void
  setChildren: (children: Child[]) => void
  setLoading: (loading: boolean) => void
}

export const useChildStore = create<ChildState>((set) => ({
  selectedChild: null,
  children: [],
  isLoading: false,
  setSelectedChild: (child) => set({ selectedChild: child }),
  setChildren: (children) => set({ children }),
  setLoading: (loading) => set({ isLoading: loading }),
}))
