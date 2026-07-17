import type { ReactNode } from 'react'

interface AppPlaceholderProps {
  title: string
  children?: ReactNode
}

/**
 * Shared layout for stub applications: renders the app title and its
 * placeholder content. Feature changes replace the content, not the file
 * structure.
 */
export function AppPlaceholder({ title, children }: AppPlaceholderProps) {
  return (
    <div className="p-4">
      <h1 className="text-lg font-semibold">{title}</h1>
      <div className="mt-2 flex flex-col items-start gap-2 text-sm text-slate-300">
        {children}
      </div>
    </div>
  )
}
