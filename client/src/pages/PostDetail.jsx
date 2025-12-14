/**
 * Post Detail Page - Full view of a single post
 * 
 * Shows the post image, caption, all comments, and lets you like/unlike.
 * You can also add new comments here.
 */

import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { API_BASE_URL, LIMITS } from '../config'

export default function PostDetail() {
  const { id } = useParams()
  const [postData, setPostData] = useState(null)
  const [newCommentText, setNewCommentText] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isLiking, setIsLiking] = useState(false)
  const [isPostingComment, setIsPostingComment] = useState(false)
  const loggedInUser = JSON.parse(localStorage.getItem('user') || 'null')
  const authToken = localStorage.getItem('token')
  const navigate = useNavigate()

  // Get all the post details from the server
  const loadPostDetails = async () => {
    try {
      setIsLoading(true)
      const response = await axios.get(`${API_BASE_URL}/posts/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      })
      setPostData(response.data)
    } catch (error) {
      console.error('Could not load post:', error)
      // If post doesn't exist, we'll show an error below
    } finally {
      setIsLoading(false)
    }
  }

  // When user clicks like/unlike button
  const handleLikeClick = async () => {
    if (!loggedInUser) return

    setIsLiking(true)
    try {
      // Check if user already liked this post
      const userHasLiked = postData.likes && postData.likes.some(like => like.id === loggedInUser.id)
      const endpoint = userHasLiked
        ? `${API_BASE_URL}/posts/${id}/unlike`
        : `${API_BASE_URL}/posts/${id}/like`

      await axios.post(
        endpoint,
        {},
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      )

      // Refresh to get updated like status
      await loadPostDetails()
    } catch (error) {
      console.error('Could not update like:', error)
    } finally {
      setIsLiking(false)
    }
  }

  // When user submits a new comment
  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    if (!newCommentText.trim()) return

    setIsPostingComment(true)
    try {
      await axios.post(
        `${API_BASE_URL}/posts/${id}/comment`,
        { text: newCommentText.trim() },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      )

      // Clear the input and refresh to show the new comment
      setNewCommentText('')
      await loadPostDetails()
    } catch (error) {
      console.error('Could not add comment:', error)
    } finally {
      setIsPostingComment(false)
    }
  }

  // Load post when page loads or when viewing a different post
  useEffect(() => {
    if (id) {
      loadPostDetails()
    }
  }, [id])

  // Show loading message
  if (isLoading) {
    return <div className="loading">Loading post...</div>
  }

  // Show error if post doesn't exist
  if (!postData || !postData.post) {
    return (
      <div className="no-posts-message">
        <p>Could not find this post</p>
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

  // Extract useful data
  const post = postData.post
  const allLikes = postData.likes || []
  const allComments = postData.comments || []
  const authorName = post.name || post.username || 'User'
  const userHasLiked = allLikes.some(like => like.id === loggedInUser?.id)
  const likeCount = allLikes.length
  const canPostComment = newCommentText.trim() && !isPostingComment

  return (
    <div className="post-detail">
      <div className="post-detail-content">
        {/* The post image */}
        <img
          src={post.image_url}
          alt={`Post by ${authorName}`}
          className="post-detail-image"
        />

        {/* Sidebar with caption, likes, and comments */}
        <div className="post-detail-sidebar">
          {/* Who posted this */}
          <div className="post-detail-header">
            <Link to={`/profile/${post.user_id}`} className="post-author">
              {authorName}
            </Link>
          </div>

          {/* Caption if there is one */}
          {post.caption && (
            <div className="post-detail-caption">
              <strong>{authorName}</strong> {post.caption}
            </div>
          )}

          {/* Like button and count */}
          <div className="post-detail-actions">
            <button
              className="like-btn-detail"
              disabled={isLiking || !loggedInUser}
              onClick={handleLikeClick}
              aria-label={userHasLiked ? 'Unlike this post' : 'Like this post'}
            >
              {userHasLiked ? '❤️' : '🤍'}
            </button>
            <span className="likes-count">
              <strong>{likeCount}</strong> {likeCount === 1 ? 'like' : 'likes'}
            </span>
          </div>

          {/* Comments section */}
          <div className="post-detail-comments-section">
            <h4>Comments</h4>
            <div className="comments-list">
              {allComments.length === 0 ? (
                <div className="no-comments">No comments yet. Be the first to comment!</div>
              ) : (
                allComments.map(comment => (
                  <div key={comment.id} className="comment-item">
                    <Link
                      to={`/profile/${comment.user_id}`}
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      <strong>{comment.username || comment.name || 'User'}</strong>
                    </Link>
                    <span> {comment.text}</span>
                  </div>
                ))
              )}
            </div>

            {/* Comment form (only show if user is logged in) */}
            {loggedInUser && (
              <form onSubmit={handleCommentSubmit} className="comment-form">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  disabled={isPostingComment}
                  maxLength={LIMITS.commentMaxLength}
                />
                <button
                  type="submit"
                  disabled={!canPostComment}
                >
                  {isPostingComment ? 'Posting...' : 'Post'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
