import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import App from './App'

vi.mock('@/services/api/authApi')

describe('App', () => {
  it('renders dashboard', () => {
    render(
      <AuthProvider>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </AuthProvider>
    )

    const heading = screen.getByText(/devfinder/i)
    expect(heading).toBeInTheDocument()
  })
})
