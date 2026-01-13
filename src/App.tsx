import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import DailyView from './pages/DailyView'
import WeeklyView from './pages/WeeklyView'
import MonthlyView from './pages/MonthlyView'
import Settings from './pages/Settings'

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/daily" replace />} />
          <Route path="daily" element={<DailyView />} />
          <Route path="weekly" element={<WeeklyView />} />
          <Route path="monthly" element={<MonthlyView />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
