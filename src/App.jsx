import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import Sidebar from './components/layout/Sidebar.jsx'
import CommandPalette from './components/layout/CommandPalette.jsx'
import useScrumerStore from './store/useScrumerStore.js'
import DashboardPage from './pages/DashboardPage.jsx'
import BacklogPage from './pages/BacklogPage.jsx'
import PlanningPage from './pages/PlanningPage.jsx'
import BoardPage from './pages/BoardPage.jsx'
import DailyPage from './pages/DailyPage.jsx'
import ReviewPage from './pages/ReviewPage.jsx'
import RetroPage from './pages/RetroPage.jsx'

export default function App() {
  const theme = useScrumerStore((s) => s.theme)

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
  }, [theme])

  return (
    <div className="app-grid flex min-h-screen">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/backlog" element={<BacklogPage />} />
          <Route path="/planning" element={<PlanningPage />} />
          <Route path="/board" element={<BoardPage />} />
          <Route path="/daily" element={<DailyPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/retro" element={<RetroPage />} />
        </Routes>
      </main>
      <CommandPalette />
    </div>
  )
}
