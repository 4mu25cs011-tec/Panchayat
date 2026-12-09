import { createContext, useContext, useState, ReactNode, useCallback } from 'react'
import { Complaint } from '../data/constants'
import { sampleComplaints } from '../data/sampleComplaints'

interface ComplaintContextType {
  complaints: Complaint[]
  addComplaint: (c: Complaint) => void
  updateComplaint: (id: string, updates: Partial<Complaint>) => void
  advanceStage: (id: string) => void
  getByToken: (token: string) => Complaint | undefined
  getByPhone: (phone: string) => Complaint[]
}

const ComplaintContext = createContext<ComplaintContextType | null>(null)

export function ComplaintProvider({ children }: { children: ReactNode }) {
  const [complaints, setComplaints] = useState<Complaint[]>(sampleComplaints)

  const addComplaint = useCallback((c: Complaint) => {
    setComplaints(prev => [c, ...prev])
  }, [])

  const updateComplaint = useCallback((id: string, updates: Partial<Complaint>) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c))
  }, [])

  const advanceStage = useCallback((id: string) => {
    setComplaints(prev => prev.map(c => {
      if (c.id !== id || c.stage >= 6) return c
      const newStage = c.stage + 1
      const newStatus = newStage >= 5 ? 'resolved' as const : 'active' as const
      return { ...c, stage: newStage, status: newStatus, updatedAt: new Date().toISOString() }
    }))
  }, [])

  const getByToken = useCallback((token: string) => complaints.find(c => c.token.toLowerCase() === token.toLowerCase()), [complaints])
  const getByPhone = useCallback((phone: string) => complaints.filter(c => c.citizenPhone === phone), [complaints])

  return (
    <ComplaintContext.Provider value={{ complaints, addComplaint, updateComplaint, advanceStage, getByToken, getByPhone }}>
      {children}
    </ComplaintContext.Provider>
  )
}

export function useComplaints() {
  const ctx = useContext(ComplaintContext)
  if (!ctx) throw new Error('useComplaints must be used within ComplaintProvider')
  return ctx
}
