/**
 * Test file for Button component
 * Tests rendering, variants, loading states, and click handling
 */

import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Button from '@/components/ui/Button'

describe('Button Component', () => {
  it('renders button with text', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByText('Click me')).toBeInTheDocument()
  })

  it('handles click events', async () => {
    const user = userEvent.setup()
    const handleClick = jest.fn()
    render(<Button onClick={handleClick}>Click me</Button>)

    await user.click(screen.getByText('Click me'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('renders primary variant with correct styles', () => {
    const { container } = render(<Button variant="primary">Primary</Button>)
    const button = container.querySelector('button')
    expect(button?.className).toContain('bg-orange-600')
  })

  it('renders secondary variant with correct styles', () => {
    const { container } = render(<Button variant="secondary">Secondary</Button>)
    const button = container.querySelector('button')
    expect(button?.className).toContain('bg-gray-200')
  })

  it('renders danger variant with correct styles', () => {
    const { container } = render(<Button variant="danger">Delete</Button>)
    const button = container.querySelector('button')
    expect(button?.className).toContain('bg-red-600')
  })

  it('disables button when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>)
    const button = screen.getByText('Disabled') as HTMLButtonElement
    expect(button.disabled).toBe(true)
  })

  it('disables button when isLoading is true', () => {
    render(<Button isLoading>Loading</Button>)
    const button = screen.getByText('Loading') as HTMLButtonElement
    expect(button.disabled).toBe(true)
  })

  it('shows loading spinner text when isLoading is true', () => {
    render(<Button isLoading>Loading</Button>)
    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })

  it('accepts type prop', () => {
    render(
      <form>
        <Button type="submit">Submit</Button>
      </form>
    )
    const button = screen.getByText('Submit') as HTMLButtonElement
    expect(button.type).toBe('submit')
  })
})
