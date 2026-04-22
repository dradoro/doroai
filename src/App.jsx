import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Detect from './pages/Detect'

export default function App() {
  return (
    <Routes>
      <Route path="/"       element={<Landing />} />
      <Route path="/detect" element={<Detect />} />
    </Routes>
  )
}
