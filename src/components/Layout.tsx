import { Outlet, Link, useLocation } from 'react-router-dom'
import { Calendar, CalendarDays, CalendarRange, Settings as SettingsIcon, Sparkles } from 'lucide-react'
import { useState } from 'react'
import AIAssistant from './AIAssistant'

export default function Layout() {
  const location = useLocation()
  const [showAI, setShowAI] = useState(false)

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="min-h-screen flex flex-col max-w-mobile mx-auto bg-white shadow-lg">
      {/* Header */}
      <header className="bg-primary-600 text-white p-4 sticky top-0 z-10 shadow-md">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Daily Planner</h1>
          <button
            onClick={() => setShowAI(true)}
            className="p-2 hover:bg-primary-700 rounded-lg transition-colors"
            aria-label="Open AI Assistant"
          >
            <Sparkles className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-gray-200 sticky bottom-0 z-10">
        <div className="flex justify-around">
          <Link
            to="/daily"
            className={`flex-1 flex flex-col items-center py-3 ${
              isActive('/daily')
                ? 'text-primary-600 bg-primary-50'
                : 'text-gray-600 hover:bg-gray-50'
            } transition-colors`}
          >
            <Calendar className="w-6 h-6" />
            <span className="text-xs mt-1">Daily</span>
          </Link>
          
          <Link
            to="/weekly"
            className={`flex-1 flex flex-col items-center py-3 ${
              isActive('/weekly')
                ? 'text-primary-600 bg-primary-50'
                : 'text-gray-600 hover:bg-gray-50'
            } transition-colors`}
          >
            <CalendarDays className="w-6 h-6" />
            <span className="text-xs mt-1">Weekly</span>
          </Link>
          
          <Link
            to="/monthly"
            className={`flex-1 flex flex-col items-center py-3 ${
              isActive('/monthly')
                ? 'text-primary-600 bg-primary-50'
                : 'text-gray-600 hover:bg-gray-50'
            } transition-colors`}
          >
            <CalendarRange className="w-6 h-6" />
            <span className="text-xs mt-1">Monthly</span>
          </Link>
          
          <Link
            to="/settings"
            className={`flex-1 flex flex-col items-center py-3 ${
              isActive('/settings')
                ? 'text-primary-600 bg-primary-50'
                : 'text-gray-600 hover:bg-gray-50'
            } transition-colors`}
          >
            <SettingsIcon className="w-6 h-6" />
            <span className="text-xs mt-1">Settings</span>
          </Link>
        </div>
      </nav>

      {/* AI Assistant Modal */}
      {showAI && <AIAssistant onClose={() => setShowAI(false)} />}
    </div>
  )
}
