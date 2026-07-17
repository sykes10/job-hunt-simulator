import { useSelector } from '@tanstack/react-store'
import { gameStore } from '@/game/stores/game.store'
import { AppPlaceholder } from '@/shared/components/AppPlaceholder'
import { profileStore } from './profile.store'

export default function ProfileApp() {
  const activeSection = useSelector(
    profileStore,
    (state) => state.activeSection,
  )
  const careerLevel = useSelector(gameStore, (state) => state.careerLevel)

  return (
    <AppPlaceholder title="Profile">
      <p data-testid="profile-active-section">Section: {activeSection}</p>
      <p data-testid="profile-career-level">Career level: {careerLevel}</p>
    </AppPlaceholder>
  )
}
