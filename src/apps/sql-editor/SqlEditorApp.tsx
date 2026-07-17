import { useSelector } from '@tanstack/react-store'
import { gameStore } from '@/game/stores/game.store'
import { AppPlaceholder } from '@/shared/components/AppPlaceholder'

export default function SqlEditorApp() {
  const activeAssignmentId = useSelector(
    gameStore,
    (state) => state.activeAssignmentId,
  )

  return (
    <AppPlaceholder title="SQL Studio">
      <p data-testid="active-assignment">
        {activeAssignmentId ?? 'No assignment selected'}
      </p>
    </AppPlaceholder>
  )
}
