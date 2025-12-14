/**
 * Profile Page - View someone's profile
 * 
 * Shows their posts, how many followers they have, and how many people they follow.
 * You can also follow or unfollow them from here.
 */

import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { API_BASE_URL } from '../config'

export default function Profile() {
  const { id } = useParams()
  const [profileData, setProfileData] = useState(null)
  const [isCurrentlyFollowing, setIsCurrentlyFollowing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isTogglingFollow, setIsTogglingFollow] = useState(false)
  const authToken = localStorage.getItem('token')
  const loggedInUser = JSON.parse(localStorage.getItem('user') || 'null')
  const navigate = useNavigate()

  // Get all the profile information from the server
  const loadProfileData = async () => {
    try {
      setIsLoading(true)
      const response = await axios.get(
        `${API_BASE_URL}/users/${id}/profile`,
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      )

      setProfileData(response.data)
      setIsCurrentlyFollowing(!!response.data.is_following)
    } catch (error) {
      console.error('Could not load profile:', error)
      // If user doesn't exist, we'll show an error message below
    } finally {
      setIsLoading(false)
    }
  }

  // Refresh the profile (useful after following/unfollowing)
  const refreshProfileData = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/users/${id}/profile`,
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      )
      setProfileData(response.data)
      setIsCurrentlyFollowing(!!response.data.is_following)
    } catch (error) {
      console.error('Could not refresh profile:', error)
    }
  }

  // When user clicks follow/unfollow button
  const handleFollowButtonClick = async () => {
    if (!loggedInUser) return

    setIsTogglingFollow(true)
    try {
      const endpoint = isCurrentlyFollowing
        ? `${API_BASE_URL}/unfollow/${profileData.user.id}`
        : `${API_BASE_URL}/follow/${profileData.user.id}`

      await axios.post(
        endpoint,
        {},
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      )

      // Get fresh data to update follower count
      await refreshProfileData()
    } catch (error) {
      console.error('Could not update follow status:', error)
    } finally {
      setIsTogglingFollow(false)
    }
  }

  // Load profile when page loads or when viewing a different user
  useEffect(() => {
    if (id) {
      loadProfileData()
    }
  }, [id])

  // Show loading message
  if (isLoading) {
    return <div className="loading">Loading profile...</div>
  }

  // Show error if profile doesn't exist
  if (!profileData) {
    return (
      <div className="no-posts-message">
        <p>Could not find this user</p>
        <button 
          onClick={() => navigate('/')}
          style={{
            marginTop: '16px',
            padding: '8px 16px',
            background: 'var(--ig-primary)',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Go Home
        </button>
      </div>
    )
  }

  // Check if this is the logged-in user's own profile
  const isMyProfile = loggedInUser && loggedInUser.id === parseInt(id)
  const userName = profileData.user.name || profileData.user.username || 'User'
  const postCount = profileData.posts.length
  const followerCount = profileData.followers
  const followingCount = profileData.following

  return (
    <div className="profile-page">
      {/* Profile Header with stats */}
      <div className="profile-header">
        <h2>{userName}</h2>

        {/* Show stats: posts, followers, following */}
        <div className="profile-stats">
          <div className="stat">
            <strong>{postCount}</strong>
            <span>posts</span>
          </div>
          <div className="stat">
            <strong>{followerCount}</strong>
            <span>followers</span>
          </div>
          <div className="stat">
            <strong>{followingCount}</strong>
            <span>following</span>
          </div>
        </div>

        {/* Follow/Unfollow button (only show if not your own profile) */}
        {!isMyProfile && (
          <button
            className="follow-btn"
            disabled={isTogglingFollow}
            onClick={handleFollowButtonClick}
          >
            {isTogglingFollow
              ? '...'
              : isCurrentlyFollowing
              ? 'Unfollow'
              : 'Follow'}
          </button>
        )}
      </div>

      {/* Grid of their posts */}
      {postCount === 0 ? (
        <div className="no-posts">
          <p>No posts yet</p>
        </div>
      ) : (
        <div className="profile-posts-grid">
          {profileData.posts.map(post => (
            <Link
              key={post.id}
              to={`/post/${post.id}`}
              className="profile-post-item"
            >
              <img src={post.image_url} alt={`Post by ${userName}`} />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
