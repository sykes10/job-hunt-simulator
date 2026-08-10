import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DataTable } from './DataTable'

describe('DataTable', () => {
  it('renders columns and rows', () => {
    render(
      <DataTable
        columns={[{ name: 'name', type: 'VARCHAR' }]}
        rows={[['Acme Corp']]}
      />,
    )

    expect(
      screen.getByRole('columnheader', { name: 'name' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Acme Corp' })).toBeInTheDocument()
  })

  it('shows the empty message when there are no columns at all', () => {
    render(<DataTable columns={[]} rows={[]} emptyMessage="No sample rows." />)

    expect(screen.getByText('No sample rows.')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('still renders headers for a real zero-row result', () => {
    render(<DataTable columns={[{ name: 'id', type: 'INTEGER' }]} rows={[]} />)

    expect(screen.getByRole('columnheader', { name: 'id' })).toBeInTheDocument()
    expect(screen.queryByRole('cell')).not.toBeInTheDocument()
  })

  it('shows column types only when showColumnTypes is set', () => {
    const { rerender } = render(
      <DataTable columns={[{ name: 'id', type: 'INTEGER' }]} rows={[]} />,
    )
    expect(screen.getByRole('columnheader', { name: 'id' })).toBeInTheDocument()

    rerender(
      <DataTable
        columns={[{ name: 'id', type: 'INTEGER' }]}
        rows={[]}
        showColumnTypes
      />,
    )
    expect(screen.getByText('INTEGER')).toBeInTheDocument()
  })

  it('copies a cell value to the clipboard on click and shows a brief confirmation', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    render(
      <DataTable
        columns={[{ name: 'name', type: 'VARCHAR' }]}
        rows={[['Acme Corp']]}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Acme Corp' }))

    expect(writeText).toHaveBeenCalledWith('Acme Corp')
    expect(await screen.findByText('Copied')).toBeInTheDocument()
  })
})
