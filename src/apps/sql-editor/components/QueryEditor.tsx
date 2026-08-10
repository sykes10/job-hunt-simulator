import Editor, { type BeforeMount, type OnMount } from '@monaco-editor/react'
import type { editor, Position } from 'monaco-editor'
import { useEffect, useRef } from 'react'
import type { ParsedTable } from '../schema-sql-parser'
import { buildSchemaCompletionItems } from '../sql-completion'

interface QueryEditorProps {
  value: string
  onChange: (value: string) => void
  schemaTables: ParsedTable[]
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

export function QueryEditor({
  value,
  onChange,
  schemaTables,
}: QueryEditorProps) {
  const schemaTablesRef = useRef(schemaTables)
  useEffect(() => {
    schemaTablesRef.current = schemaTables
  }, [schemaTables])

  const disposableRef = useRef<{ dispose(): void } | null>(null)
  useEffect(() => () => disposableRef.current?.dispose(), [])

  const handleMount: OnMount = (_editor, monaco) => {
    disposableRef.current = monaco.languages.registerCompletionItemProvider(
      'sql',
      {
        triggerCharacters: ['.', ' '],
        provideCompletionItems(model: editor.ITextModel, position: Position) {
          const word = model.getWordUntilPosition(position)
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn,
          }
          const items = buildSchemaCompletionItems(schemaTablesRef.current)
          return {
            suggestions: items.map((item) => ({
              label: item.label,
              insertText: item.insertText,
              detail: item.detail,
              kind:
                item.kind === 'table'
                  ? monaco.languages.CompletionItemKind.Struct
                  : monaco.languages.CompletionItemKind.Field,
              sortText:
                item.kind === 'table' ? `0_${item.label}` : `1_${item.label}`,
              range,
            })),
          }
        },
      },
    )
  }

  return (
    <Editor
      height="100%"
      language="sql"
      theme="job-hunt-sql"
      beforeMount={handleBeforeMount}
      onMount={handleMount}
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
