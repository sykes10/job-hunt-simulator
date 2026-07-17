import { Store } from '@tanstack/store'
import type { SqlEditorFeatureState } from './sql-editor.types'

const initialSqlEditorState: SqlEditorFeatureState = {
  draftSql: '',
}

export const sqlEditorStore = new Store<SqlEditorFeatureState>(
  initialSqlEditorState,
)

export function resetSqlEditorStore(): void {
  sqlEditorStore.setState(() => initialSqlEditorState)
}
