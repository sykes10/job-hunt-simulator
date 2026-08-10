export function DesktopBackground() {
  return (
    <div aria-hidden="true" className="absolute inset-0 bg-ground">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 640px 520px at 12% 8%, var(--color-ground-glow-1), transparent 60%), radial-gradient(ellipse 680px 560px at 88% 92%, var(--color-ground-glow-2), transparent 60%)',
        }}
      />
    </div>
  )
}
