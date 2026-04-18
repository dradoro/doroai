import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Detect from './pages/Detect'
import Login from './pages/Login'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/detect" element={<Detect />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  )
}
