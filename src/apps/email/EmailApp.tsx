import { useSelector } from '@tanstack/react-store'
import { AppPlaceholder } from '@/shared/components/AppPlaceholder'
import { Button } from '@/shared/components/Button'
import { emailStore, selectEmail } from './email.store'

export default function EmailApp() {
  const selectedEmailId = useSelector(
    emailStore,
    (state) => state.selectedEmailId,
  )

  return (
    <AppPlaceholder title="Email">
      <p data-testid="selected-email">
        {selectedEmailId ?? 'No email selected'}
      </p>
      <Button onClick={() => selectEmail('email-1')}>Select first email</Button>
    </AppPlaceholder>
  )
}
