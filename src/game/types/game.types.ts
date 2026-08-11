import type { AppDestination } from '@/game/navigation/app-destination'

export const careerLevels = [
  'unemployed',
  'intern',
  'junior',
  'mid-level',
  'senior',
  'staff',
] as const

export type CareerLevel = (typeof careerLevels)[number]

export const jobApplicationStatuses = [
  'submitted',
  'rejected',
  'interview',
  'offer',
] as const

export type JobApplicationStatus = (typeof jobApplicationStatuses)[number]

export interface JobApplication {
  id: string
  jobId: string
  companyName: string
  status: JobApplicationStatus
}

export interface GameEmail {
  id: string
  from: string
  subject: string
  body: string
  read: boolean
  action?: {
    label: string
    destination: AppDestination
  }
}

export interface GameState {
  careerLevel: CareerLevel
  activeAssignmentId: string | null
  completedAssignmentIds: string[]
  applications: JobApplication[]
  emails: GameEmail[]
}

export function createInitialGameState(): GameState {
  return {
    careerLevel: 'unemployed',
    activeAssignmentId: null,
    completedAssignmentIds: [],
    applications: [],
    emails: [],
  }
}
