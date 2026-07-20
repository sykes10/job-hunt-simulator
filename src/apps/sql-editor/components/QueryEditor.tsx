import Editor from '@monaco-editor/react'

interface QueryEditorProps {
  value: string
  onChange: (value: string) => void
}

export function QueryEditor({ value, onChange }: QueryEditorProps) {
  return (
    <Editor
      height="100%"
      language="sql"
      theme="vs-dark"
      value={value}
      onChange={(next) => onChange(next ?? '')}
      options={{ minimap: { enabled: false }, fontSize: 13 }}
    />
  )
}
