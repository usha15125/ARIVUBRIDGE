import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'

describe('Home Page Login and Registration Navigation', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.pushState({}, '', '/')
  })

  it('shows visible header Login and hero Get Started / Register buttons linking to /login and /register', async () => {
    const user = userEvent.setup()
    render(<App />)

    const registerLink = await screen.findByRole('link', {
      name: /get started \/ register/i,
    })
    const loginLinks = screen.getAllByRole('link', { name: /^login$/i })

    expect(loginLinks.length).toBeGreaterThanOrEqual(2)
    expect(loginLinks[0]).toHaveAttribute('href', '/login')
    expect(registerLink).toHaveAttribute('href', '/register')
    expect(
      screen.getByText(/students and faculty members sign in through the same login page/i),
    ).toBeInTheDocument()

    // Click header Login -> navigates to /login
    await user.click(loginLinks[0])
    await waitFor(() => {
      expect(window.location.pathname).toBe('/login')
    })

    // Return home and click hero Get Started / Register -> navigates to /register
    window.history.pushState({}, '', '/')
    const { unmount } = render(<App />)
    const registerCta = await screen.findByRole('link', {
      name: /get started \/ register/i,
    })
    await user.click(registerCta)
    await waitFor(() => {
      expect(window.location.pathname).toBe('/register')
    })
    unmount()
  })

  it('translates home Login and Register buttons cleanly in Tamil and Hindi', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'தமிழ்' }))
    expect(
      screen.getByRole('link', { name: /தொடங்குங்கள் \/ பதிவு செய்க/i }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('link', { name: /உள்நுழைக/i }).length,
    ).toBeGreaterThanOrEqual(2)

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }))
    expect(
      screen.getByRole('link', { name: /शुरू करें \/ पंजीकरण करें/i }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('link', { name: /लॉग इन/i }).length,
    ).toBeGreaterThanOrEqual(2)
  })
})
