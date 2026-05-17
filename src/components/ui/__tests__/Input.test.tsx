/**
 * Test file for UI Input component
 * Tests rendering, user interaction, and validation
 */

import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Input from '@/components/ui/Input'

describe('Input Component', () => {
  it('renders with label', () => {
    render(<Input label="Email" type="email" />)
    expect(screen.getByText('Email')).toBeInTheDocument()
  })

  it('renders input field', () => {
    render(<Input label="Username" type="text" placeholder="Enter username" />)
    const input = screen.getByPlaceholderText('Enter username') as HTMLInputElement
    expect(input).toBeInTheDocument()
  })

  it('displays error message when provided', () => {
    render(<Input label="Password" error="Password is required" />)
    expect(screen.getByText('Password is required')).toBeInTheDocument()
  })

  it('accepts user input', async () => {
    const user = userEvent.setup()
    const { container } = render(<Input label="Test" type="text" />)
    const input = container.querySelector('input') as HTMLInputElement

    await user.type(input, 'test value')
    expect(input.value).toBe('test value')
  })

  it('applies error class when error exists', () => {
    const { container } = render(<Input error="Error message" />)
    const input = container.querySelector('input')
    expect(input?.className).toContain('border-red-500')
  })

  it('handles all standard input types', () => {
    const types = ['text', 'email', 'password', 'number', 'date']
    types.forEach((type) => {
      const { container } = render(<Input type={type} />)
      const input = container.querySelector('input') as HTMLInputElement
      expect(input.type).toBe(type)
    })
  })
})
