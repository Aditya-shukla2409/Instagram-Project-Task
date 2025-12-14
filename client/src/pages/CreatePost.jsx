/**
 * Create Post Page - Where users make new posts
 * 
 * Users can share an image (via URL) and add an optional caption.
 * After posting, they're taken back to their feed.
 */

import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL, LIMITS } from '../config'

export default function CreatePost() {
  const [imageUrl, setImageUrl] = useState('')
  const [caption, setCaption] = useState('')
  const [errorMessage, setErrorMessage] = useState(null)
  const [isPosting, setIsPosting] = useState(false)
  const authToken = localStorage.getItem('token')
  const navigate = useNavigate()

  // When user submits the form
  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage(null)
    setIsPosting(true)

    // Make sure they entered an image URL
    if (!imageUrl.trim()) {
      setErrorMessage('Please enter an image URL')
      setIsPosting(false)
      return
    }

    // Check if it's a valid URL
    let isValidUrl = false
    try {
      new URL(imageUrl)
      isValidUrl = true
    } catch {
      isValidUrl = false
    }

    if (!isValidUrl) {
      setErrorMessage('That doesn\'t look like a valid URL. Please check and try again.')
      setIsPosting(false)
      return
    }

    // Try to create the post
    try {
      await axios.post(
        `${API_BASE_URL}/posts`,
        {
          image_url: imageUrl.trim(),
          caption: caption.trim() || null
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      )

      // Success! Go back to the feed
      navigate('/')
    } catch (error) {
      // Something went wrong
      const message = error?.response?.data?.error || 'Could not create post. Please try again.'
      setErrorMessage(message)
    } finally {
      setIsPosting(false)
    }
  }

  const remainingCharacters = LIMITS.captionMaxLength - caption.length
  const canSubmit = imageUrl.trim() && !isPosting

  return (
    <div className="card">
      <h3>Create New Post</h3>
      
      <form onSubmit={handleFormSubmit}>
        {/* Image URL Input */}
        <label htmlFor="image-url">
          Image URL
        </label>
        <input
          id="image-url"
          type="url"
          placeholder="https://example.com/image.jpg"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          disabled={isPosting}
          required
        />
        
        {/* Caption Input */}
        <label htmlFor="caption">
          Caption (optional)
        </label>
        <textarea
          id="caption"
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          disabled={isPosting}
          maxLength={LIMITS.captionMaxLength}
        />
        <small>
          {caption.length}/{LIMITS.captionMaxLength} characters
          {remainingCharacters < 50 && remainingCharacters > 0 && (
            <span style={{ color: 'var(--ig-error)' }}>
              {' '}({remainingCharacters} left)
            </span>
          )}
        </small>

        {/* Submit Button */}
        <button type="submit" disabled={!canSubmit}>
          {isPosting ? 'Posting...' : 'Share Post'}
        </button>
      </form>

      {/* Show error if something went wrong */}
      {errorMessage && <div className="error">{errorMessage}</div>}

      {/* Show preview of the image they're about to post */}
      {imageUrl && (
        <div style={{ 
          marginTop: '24px', 
          padding: '16px', 
          background: 'var(--ig-background)', 
          borderRadius: '4px' 
        }}>
          <p style={{ fontSize: '14px', marginBottom: '12px', fontWeight: '600' }}>
            Preview:
          </p>
          <img
            src={imageUrl}
            alt="Preview of your post"
            style={{
              width: '100%',
              maxHeight: '400px',
              objectFit: 'contain',
              borderRadius: '4px',
              border: '1px solid var(--ig-border)'
            }}
            onError={() => {
              setErrorMessage('Could not load that image. Please check the URL and try again.')
            }}
          />
        </div>
      )}
    </div>
  )
}
