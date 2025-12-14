/**
 * Main App Component - The shell that wraps everything
 * 
 * This handles the overall layout, navigation header, and makes sure
 * users are logged in before accessing protected pages.
 */

import React from 'react'
import { Outlet, Link, useNavigate, Navigate } from 'react-router-dom'

/**
 * Header Component - The navigation bar at the top
 * 
 * Shows different links depending on whether you're logged in or not.
 * Logged in users see: Home, Create, Profile, Logout
 * Guests see: Login, Sign Up
 */
function Header() {
  const navigate = useNavigate()
  const authToken = localStorage.getItem('token')
  const currentUser = JSON.parse(localStorage.getItem('user') || 'null')

  // When user clicks logout
  const handleLogout = () => {
    // Clear everything and send them back to login
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <header className="header">
      {/* Logo that links to home */}
      <Link to="/" className="logo" aria-label="Go to Home">
        Instagram
      </Link>

      {/* Navigation menu */}
      <nav className="nav-links">
        {authToken ? (
          // You're logged in - show these options
          <>
            <Link to="/" aria-label="Home Feed">
              Home
            </Link>
            <Link to="/create" aria-label="Create a new post">
              Create
            </Link>
            {currentUser && (
              <Link 
                to={`/profile/${currentUser.id}`} 
                aria-label="Your Profile"
              >
                Profile
              </Link>
            )}
            <button 
              onClick={handleLogout} 
              className="logout-btn"
              aria-label="Logout"
            >
              Logout
            </button>
          </>
        ) : (
          // You're not logged in - show these options
          <>
            <Link to="/login" aria-label="Login">
              Login
            </Link>
            <Link to="/signup" aria-label="Sign Up">
              Sign Up
            </Link>
          </>
        )}
      </nav>
    </header>
  )
}

/**
 * Protected Route Wrapper
 * 
 * This makes sure you're logged in before you can see certain pages.
 * If you're not logged in, it automatically sends you to the login page.
 */
function ProtectedRoute({ children }) {
  const authToken = localStorage.getItem('token')
  
  if (!authToken) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

/**
 * Main App Component
 * 
 * This is the root component that provides the layout structure.
 * All pages render inside the <Outlet /> component.
 */
export default function App() {
  return (
    <div className="app">
      <Header />
      <main className="container">
        <Outlet />
      </main>
    </div>
  )
}

export { ProtectedRoute }
