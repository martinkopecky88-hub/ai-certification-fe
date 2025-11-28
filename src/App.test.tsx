import { render, screen } from '@testing-library/react'
import { ThemeProvider } from './contexts/ThemeContext'
import App from './App'

describe('App', () => {
  it('renders dashboard', () => {
    render(
      <ThemeProvider>
        <App />
      </ThemeProvider>
    )

    const heading = screen.getByText(/devfinder/i)
    expect(heading).toBeInTheDocument()
  })
})
