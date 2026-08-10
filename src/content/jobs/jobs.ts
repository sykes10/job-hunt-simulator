import { type Job, jobSchema } from '@/content/schemas/job.schema'

export const jobs: Job[] = jobSchema.array().parse([
  {
    id: 'job-initech-junior-analyst',
    title: 'Junior Data Analyst',
    companyName: 'Initech',
    description:
      "Entry-level role pulling reports out of Initech's order database. You'll write SELECTs against a handful of tables to answer questions from the sales team.",
    assignmentId: 'assign-1',
  },
  {
    id: 'job-umbrella-data-associate',
    title: 'Data Associate',
    companyName: 'Umbrella Corp',
    description:
      "Umbrella's research division needs someone to join lab results with sample metadata and summarize trends for the weekly report.",
  },
  {
    id: 'job-hooli-bi-intern',
    title: 'Business Intelligence Intern',
    companyName: 'Hooli',
    description:
      "Support Hooli's BI team by querying product usage data and building simple aggregate views for the dashboard team.",
  },
])
