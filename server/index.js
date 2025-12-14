const express = require('express')
const bodyParser = require('body-parser')
const cors = require('cors')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { open } = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')

const DB_FILE = path.join(__dirname, 'mini_instagram.db')
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwt'

const app = express()
app.use(cors())
app.use(bodyParser.json())

let db

async function initDb() {
  db = await open({ filename: DB_FILE, driver: sqlite3.Database })
  // Create tables
  await db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT
    );

    CREATE TABLE IF NOT EXISTS follows (
      follower_id INTEGER NOT NULL,
      following_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (follower_id, following_id),
      FOREIGN KEY(follower_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(following_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      image_url TEXT NOT NULL,
      caption TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS likes (
      user_id INTEGER NOT NULL,
      post_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY(user_id, post_id),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(post_id) REFERENCES posts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      post_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(post_id) REFERENCES posts(id) ON DELETE CASCADE
    );
  `)
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization
  if (!auth)
    return res.status(401).json({ error: 'Missing authorization header' })
  const parts = auth.split(' ')
  if (parts.length !== 2 || parts[0] !== 'Bearer')
    return res.status(401).json({ error: 'Invalid authorization format' })
  const token = parts[1]
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = payload
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

// Signup
app.post('/api/signup', async (req, res) => {
  const { username, password, name } = req.body
  if (!username || !password)
    return res.status(400).json({ error: 'username and password required' })
  const hashed = await bcrypt.hash(password, 10)
  try {
    const result = await db.run(
      'INSERT INTO users (username, password, name) VALUES (?, ?, ?)',
      [username, hashed, name || null]
    )
    const user = { id: result.lastID, username, name }
    const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' })
    res.json({ user, token })
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE'))
      return res.status(400).json({ error: 'username already exists' })
    res.status(500).json({ error: 'db error', details: err.message })
  }
})

// Login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body
  if (!username || !password)
    return res.status(400).json({ error: 'username and password required' })
  try {
    const user = await db.get(
      'SELECT id, username, password, name FROM users WHERE username = ?',
      [username]
    )
    if (!user) return res.status(400).json({ error: 'invalid credentials' })
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(400).json({ error: 'invalid credentials' })
    const payload = { id: user.id, username: user.username, name: user.name }
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
    res.json({ user: payload, token })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Follow user
app.post('/api/follow/:id', authMiddleware, async (req, res) => {
  const follower = req.user.id
  const following = Number(req.params.id)
  if (follower === following)
    return res.status(400).json({ error: "can't follow yourself" })
  try {
    await db.run(
      'INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)',
      [follower, following]
    )
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Unfollow
app.post('/api/unfollow/:id', authMiddleware, async (req, res) => {
  const follower = req.user.id
  const following = Number(req.params.id)
  try {
    await db.run(
      'DELETE FROM follows WHERE follower_id = ? AND following_id = ?',
      [follower, following]
    )
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Create post
app.post('/api/posts', authMiddleware, async (req, res) => {
  const user_id = req.user.id
  const { image_url, caption } = req.body
  if (!image_url) return res.status(400).json({ error: 'image_url required' })
  try {
    const result = await db.run(
      'INSERT INTO posts (user_id, image_url, caption) VALUES (?, ?, ?)',
      [user_id, image_url, caption || null]
    )
    const post = await db.get('SELECT * FROM posts WHERE id = ?', [
      result.lastID,
    ])
    res.json({ post })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Like a post
app.post('/api/posts/:id/like', authMiddleware, async (req, res) => {
  const user_id = req.user.id
  const post_id = Number(req.params.id)
  try {
    await db.run(
      'INSERT OR IGNORE INTO likes (user_id, post_id) VALUES (?, ?)',
      [user_id, post_id]
    )
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Unlike a post
app.post('/api/posts/:id/unlike', authMiddleware, async (req, res) => {
  const user_id = req.user.id
  const post_id = Number(req.params.id)
  try {
    await db.run('DELETE FROM likes WHERE user_id = ? AND post_id = ?', [
      user_id,
      post_id,
    ])
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Comment on post
app.post('/api/posts/:id/comment', authMiddleware, async (req, res) => {
  const user_id = req.user.id
  const post_id = Number(req.params.id)
  const { text } = req.body
  if (!text) return res.status(400).json({ error: 'comment text required' })
  try {
    const result = await db.run(
      'INSERT INTO comments (user_id, post_id, text) VALUES (?, ?, ?)',
      [user_id, post_id, text]
    )
    const comment = await db.get(
      'SELECT c.*, u.username, u.name FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?',
      [result.lastID]
    )
    res.json({ comment })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get post detail
app.get('/api/posts/:id', authMiddleware, async (req, res) => {
  const post_id = Number(req.params.id)
  try {
    const post = await db.get(
      'SELECT p.*, u.username, u.name FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?',
      [post_id]
    )
    if (!post) return res.status(404).json({ error: 'not found' })
    const likes = await db.all(
      'SELECT u.id, u.username FROM likes l JOIN users u ON u.id = l.user_id WHERE l.post_id = ?',
      [post_id]
    )
    const comments = await db.all(
      'SELECT c.*, u.username, u.name FROM comments c JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.created_at ASC',
      [post_id]
    )
    res.json({ post, likes, comments })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Feed: posts from users the logged-in user follows (including own posts)
app.get('/api/feed', authMiddleware, async (req, res) => {
  const user_id = req.user.id
  try {
    const posts = await db.all(
      `
      SELECT p.*, u.username, u.name
      FROM posts p
      JOIN users u ON u.id = p.user_id
      WHERE p.user_id IN (
        SELECT following_id FROM follows WHERE follower_id = ?
        UNION
        SELECT ?
      )
      ORDER BY p.created_at DESC
      LIMIT 50
    `,
      [user_id, user_id]
    )

    // attach likes count, liked_by_user, comments
    const enriched = await Promise.all(
      posts.map(async post => {
        const likes = await db.all(
          'SELECT user_id FROM likes WHERE post_id = ?',
          [post.id]
        )
        const liked_by_user = likes.some(l => l.user_id === user_id)
        const comments = await db.all(
          'SELECT c.*, u.username, u.name FROM comments c JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.created_at ASC',
          [post.id]
        )
        return { ...post, likes_count: likes.length, liked_by_user, comments }
      })
    )

    res.json({ posts: enriched })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get profile: posts and follower/following counts
app.get('/api/users/:id/profile', authMiddleware, async (req, res) => {
  const user_id = Number(req.params.id)
  try {
    const user = await db.get(
      'SELECT id, username, name FROM users WHERE id = ?',
      [user_id]
    )
    if (!user) return res.status(404).json({ error: 'user not found' })
    const posts = await db.all(
      'SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC',
      [user_id]
    )
    const followers = await db.get(
      'SELECT COUNT(*) as cnt FROM follows WHERE following_id = ?',
      [user_id]
    )
    const following = await db.get(
      'SELECT COUNT(*) as cnt FROM follows WHERE follower_id = ?',
      [user_id]
    )
    // determine whether the requesting user follows this profile
    let is_following = false
    try {
      const row = await db.get(
        'SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?',
        [req.user.id, user_id]
      )
      is_following = !!row
    } catch (e) {
      // ignore
    }

    res.json({
      user,
      posts,
      followers: followers.cnt,
      following: following.cnt,
      is_following,
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Start server
const PORT = process.env.PORT || 4000
initDb()
  .then(() => {
    app.listen(PORT, () =>
      console.log('Mini Instagram server listening on', PORT)
    )
  })
  .catch(err => {
    console.error('Failed init db', err)
  })
