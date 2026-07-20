import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initializeSqlEditorPersistedState } from '@/apps/sql-editor/sql-editor.store'
import { seedDevGameState } from '@/game/dev-seed'
import { initializeGameState } from '@/game/stores/game.store'
import { startAutoSave } from '@/persistence/auto-save'
import { persistenceGateway } from '@/persistence/persistence.gateway'
import { initializeDesktopState } from '@/shell/stores/desktop.store'
import { App } from './App'
import '@/shared/styles/index.css'

const savedGame = persistenceGateway.load()
if (savedGame) {
  initializeGameState(savedGame.game)
  initializeDesktopState(savedGame.desktop)
  initializeSqlEditorPersistedState(savedGame.applications.sqlEditor)
}
seedDevGameState()
startAutoSave()

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Missing #root element')

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
