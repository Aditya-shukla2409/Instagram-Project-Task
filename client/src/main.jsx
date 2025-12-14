import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import App, { ProtectedRoute } from './App'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Home from './pages/Home'
import CreatePost from './pages/CreatePost'
import Profile from './pages/Profile'
import PostDetail from './pages/PostDetail'
import './styles.css'

const root = createRoot(document.getElementById('root'))
root.render(
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/" element={<App />}>
        <Route index element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="create" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
        <Route path="profile/:id" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="post/:id" element={<ProtectedRoute><PostDetail /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
)
