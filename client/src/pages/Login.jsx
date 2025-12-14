/**
 * Login Page - Where users sign in
 * 
 * Users enter their username and password to access their account.
 * After logging in, they're taken to their home feed.
 */

import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState(null)
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const navigate = useNavigate()

  // When user submits the login form
  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage(null)
    setIsLoggingIn(true)

    // Make sure they filled in both fields
    if (!username.trim() || !password.trim()) {
      setErrorMessage('Please enter both your username and password')
      setIsLoggingIn(false)
      return
    }

    try {
      // Try to log them in
      const response = await axios.post(`${API_BASE_URL}/login`, {
        username: username.trim(),
        password
      })

      // Success! Save their login info
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))

      // Take them to their feed
      navigate('/')
    } catch (error) {
      // Something went wrong - show a friendly message
      const message = error?.response?.data?.error || 'Login failed. Please check your username and password and try again.'
      setErrorMessage(message)
    } finally {
      setIsLoggingIn(false)
    }
  }

  return (
    <div className="auth-card">
      <h2>Instagram</h2>
      
      <form onSubmit={handleFormSubmit}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={isLoggingIn}
          autoComplete="username"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoggingIn}
          autoComplete="current-password"
          required
        />
        <button type="submit" disabled={isLoggingIn}>
          {isLoggingIn ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      {/* Show error message if login failed */}
      {errorMessage && <div className="error">{errorMessage}</div>}

      {/* Link to signup page */}
      <div>
        Don't have an account?{' '}
        <a href="/signup">Sign up</a>
      </div>
    </div>
  )
}
