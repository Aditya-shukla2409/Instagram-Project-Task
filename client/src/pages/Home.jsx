/**
 * Home Feed Page - Where users see posts from people they follow
 * 
 * This is the main feed page that shows up after logging in.
 * It displays posts from users you follow, plus your own posts.
 */

import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { API_BASE_URL } from '../config'

/**
 * Single Post Component
 * Shows one post with image, caption, likes, and comments preview
 */
function Post({ post, refresh }) {
  const authToken = localStorage.getItem('token')

  // When user clicks like/unlike button
  const handleLikeClick = async () => {
    try {
      // Figure out which endpoint to call based on current like status
      const shouldUnlike = post.liked_by_user
      const endpoint = shouldUnlike
        ? `${API_BASE_URL}/posts/${post.id}/unlike`
        : `${API_BASE_URL}/posts/${post.id}/like`

      // Send the like/unlike request
      await axios.post(endpoint, {}, {
        headers: { Authorization: `Bearer ${authToken}` }
      })

      // Refresh the feed to show updated like count
      refresh()
    } catch (error) {
      console.error('Oops! Could not update like:', error)
      // In a real app, you'd show a nice error message to the user
    }
  }

  const postAuthor = post.username || post.name || 'User'
  const likeCount = post.likes_count || 0
  const hasComments = post.comments && post.comments.length > 0
  const commentPreviewCount = 2 // Show first 2 comments in preview

  return (
    <article className="post">
      {/* Who posted this */}
      <header className="post-header">
        <Link to={`/profile/${post.user_id}`}>
          {postAuthor}
        </Link>
      </header>

      {/* The actual image */}
      <img 
        src={post.image_url} 
        alt={`Post by ${postAuthor}`}
        loading="lazy"
      />

      {/* Like button and like count */}
      <div className="post-actions">
        <button 
          onClick={handleLikeClick} 
          className="like-btn"
          aria-label={post.liked_by_user ? 'Unlike this post' : 'Like this post'}
        >
          {post.liked_by_user ? '❤️' : '🤍'}
        </button>
        <Link 
          to={`/post/${post.id}`} 
          className="likes-link"
        >
          <strong>{likeCount}</strong> {likeCount === 1 ? 'like' : 'likes'}
        </Link>
      </div>

      {/* Caption if there is one */}
      {post.caption && (
        <div className="caption">
          <strong>{postAuthor}</strong> {post.caption}
        </div>
      )}

      {/* Show a few comments, with link to see all */}
      {hasComments && (
        <div className="comments">
          {post.comments.slice(0, commentPreviewCount).map(comment => (
            <div key={comment.id} className="comment">
              <strong>{comment.username || comment.name || 'User'}</strong>
              {comment.text}
            </div>
          ))}
          {post.comments.length > commentPreviewCount && (
            <Link 
              to={`/post/${post.id}`} 
              className="view-all-comments"
            >
              View all {post.comments.length} comments
            </Link>
          )}
        </div>
      )}
    </article>
  )
}

/**
 * Main Home Feed Component
 * This is what users see when they visit the home page
 */
export default function Home() {
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const authToken = localStorage.getItem('token')

  // Fetch posts from the API
  const fetchFeed = async () => {
    try {
      setIsLoading(true)
      const response = await axios.get(`${API_BASE_URL}/feed`, {
        headers: { Authorization: `Bearer ${authToken}` }
      })
      
      // Store the posts we got back
      setPosts(response.data.posts || [])
    } catch (error) {
      console.error('Could not load your feed:', error)
      // In a real app, show a friendly error message
    } finally {
      setIsLoading(false)
    }
  }

  // Load the feed when this page first loads
  useEffect(() => {
    fetchFeed()
  }, [])

  // Show loading message while fetching
  if (isLoading) {
    return (
      <div className="loading">
        Loading your feed...
      </div>
    )
  }

  // Show helpful message if feed is empty
  if (posts.length === 0) {
    return (
      <div className="no-posts-message">
        <p>No posts in your feed yet.</p>
        <p>Follow some users or create your first post!</p>
      </div>
    )
  }

  // Show all the posts
  return (
    <div className="feed-container">
      <div className="posts">
        {posts.map(post => (
          <Post 
            key={post.id} 
            post={post} 
            refresh={fetchFeed}
          />
        ))}
      </div>
    </div>
  )
}
