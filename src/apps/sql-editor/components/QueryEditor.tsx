import Editor, { type BeforeMount } from '@monaco-editor/react'

interface QueryEditorProps {
  value: string
  onChange: (value: string) => void
}

const handleBeforeMount: BeforeMount = (monaco) => {
  monaco.editor.defineTheme('job-hunt-sql', {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#15131f',
      'editor.lineHighlightBackground': '#1b1929',
      'editorLineNumber.foreground': '#6b6884',
      'editorLineNumber.activeForeground': '#9691ad',
      'editorCursor.foreground': '#b285ec',
      'editorIndentGuide.background': '#2a2740',
    },
  })
}

export function QueryEditor({ value, onChange }: QueryEditorProps) {
  return (
    <Editor
      height="100%"
      language="sql"
      theme="job-hunt-sql"
      beforeMount={handleBeforeMount}
      value={value}
      onChange={(next) => onChange(next ?? '')}
      options={{
        minimap: { enabled: false },
        fontSize: 13,
        padding: { top: 12 },
      }}
    />
  )
}
