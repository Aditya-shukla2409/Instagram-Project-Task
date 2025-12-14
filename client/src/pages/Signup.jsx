/**
 * Signup Page - Where new users create an account
 * 
 * Users enter a username, optional name, and password to create their account.
 * After signing up, they're automatically logged in and taken to their feed.
 */

import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config'

export default function Signup() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [errorMessage, setErrorMessage] = useState(null)
  const [isSigningUp, setIsSigningUp] = useState(false)
  const navigate = useNavigate()

  // When user submits the signup form
  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage(null)
    setIsSigningUp(true)

    // Make sure they filled in the required fields
    if (!username.trim() || !password.trim()) {
      setErrorMessage('Username and password are required')
      setIsSigningUp(false)
      return
    }

    // Make sure password is long enough
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long')
      setIsSigningUp(false)
      return
    }

    try {
      // Try to create their account
      const response = await axios.post(`${API_BASE_URL}/signup`, {
        username: username.trim(),
        password,
        name: name.trim() || null
      })

      // Success! Save their login info (they're automatically logged in)
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))

      // Take them to their feed
      navigate('/')
    } catch (error) {
      // Something went wrong - show a friendly message
      const message = error?.response?.data?.error || 'Could not create account. Please try again.'
      setErrorMessage(message)
    } finally {
      setIsSigningUp(false)
    }
  }

  return (
    <div className="auth-card">
      <h2>Instagram</h2>
      <p style={{ 
        textAlign: 'center', 
        color: 'var(--ig-text-secondary)', 
        fontSize: '17px',
        fontWeight: '600',
        marginBottom: '20px'
      }}>
        Sign up to see photos and videos from your friends.
      </p>
      
      <form onSubmit={handleFormSubmit}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={isSigningUp}
          autoComplete="username"
          required
        />
        <input
          type="text"
          placeholder="Full Name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isSigningUp}
          autoComplete="name"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isSigningUp}
          autoComplete="new-password"
          required
        />
        <button type="submit" disabled={isSigningUp}>
          {isSigningUp ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>

      {/* Show error message if signup failed */}
      {errorMessage && <div className="error">{errorMessage}</div>}

      {/* Link to login page */}
      <div>
        Already have an account?{' '}
        <a href="/login">Log in</a>
      </div>
    </div>
  )
}
