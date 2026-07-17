import { useSelector } from '@tanstack/react-store'
import { AppPlaceholder } from '@/shared/components/AppPlaceholder'
import { internetStore } from './internet.store'

export default function InternetApp() {
  const activeView = useSelector(internetStore, (state) => state.activeView)

  return (
    <AppPlaceholder title="Internet">
      <p data-testid="internet-active-view">Active view: {activeView}</p>
    </AppPlaceholder>
  )
}
