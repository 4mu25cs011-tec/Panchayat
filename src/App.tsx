import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import FileComplaint from './pages/FileComplaint'
import TrackComplaint from './pages/TrackComplaint'
import JanSunwai from './pages/JanSunwai'
import Analytics from './pages/Analytics'
import AdminDesk from './pages/AdminDesk'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/file" element={<FileComplaint />} />
        <Route path="/track" element={<TrackComplaint />} />
        <Route path="/jansunwai" element={<JanSunwai />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/admin" element={<AdminDesk />} />
      </Route>
    </Routes>
  )
}
