// @vitest-environment jsdom
import { act, fireEvent, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

it('boots the standalone site and opens the album without workspace services', async () => {
  const container = document.createElement('div')
  container.id = 'root'
  document.body.append(container)
  await act(async () => { await import('./rekindle') })
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Keep their')
  expect(screen.getByText('Memories that don’t go cold')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Open the family album' }))
  expect(screen.getByRole('heading', { name: 'Our table, through time.' })).toBeTruthy()
  expect(screen.queryByRole('link', { name: 'WongStack' })).toBeNull()
  container.remove()
})
