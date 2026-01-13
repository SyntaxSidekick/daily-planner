import { useState, useEffect } from 'react'
import { Save, Database, Key, Trash2 } from 'lucide-react'
import { getSetting, setSetting } from '@/lib/db'
import { usePlannerStore } from '@/store/planner'

export default function Settings() {
  const [apiKey, setApiKey] = useState('')
  const [lastSync, setLastSync] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const { syncWithServer } = usePlannerStore()

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    const key = await getSetting('openai_api_key')
    const sync = await getSetting('lastSync')
    setApiKey(key || '')
    setLastSync(sync)
  }

  const handleSaveApiKey = async () => {
    setIsSaving(true)
    setSaveMessage('')
    try {
      await setSetting('openai_api_key', apiKey)
      setSaveMessage('API key saved successfully!')
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (error) {
      setSaveMessage('Failed to save API key')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSync = async () => {
    try {
      await syncWithServer()
      const newSyncTime = await getSetting('lastSync')
      setLastSync(newSyncTime)
      setSaveMessage('Sync completed successfully!')
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (error) {
      setSaveMessage('Sync failed. Please try again.')
    }
  }

  const handleClearData = async () => {
    if (confirm('Are you sure you want to clear all local data? This cannot be undone.')) {
      try {
        // This would clear IndexedDB
        const db = await (await import('@/lib/db')).getDB()
        await db.clear('tasks')
        await db.clear('events')
        setSaveMessage('Data cleared successfully!')
        setTimeout(() => window.location.reload(), 1000)
      } catch (error) {
        setSaveMessage('Failed to clear data')
      }
    }
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      {/* API Key Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Key className="w-5 h-5 text-primary-600" />
          <h2 className="font-semibold">OpenAI API Key</h2>
        </div>
        <p className="text-sm text-gray-600 mb-3">
          Enter your OpenAI API key to enable the AI Assistant feature. Get your key from{' '}
          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-600 hover:underline"
          >
            OpenAI Platform
          </a>
          .
        </p>
        <div className="flex gap-2">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="input-field flex-1"
            placeholder="sk-..."
          />
          <button
            onClick={handleSaveApiKey}
            disabled={isSaving}
            className="btn-primary flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>

      {/* Sync Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Database className="w-5 h-5 text-primary-600" />
          <h2 className="font-semibold">Data Sync</h2>
        </div>
        <p className="text-sm text-gray-600 mb-3">
          Sync your planner data with the server. Data is automatically saved locally and can be synced to MySQL when online.
        </p>
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {lastSync ? (
              <>Last synced: {new Date(lastSync).toLocaleString()}</>
            ) : (
              <>Never synced</>
            )}
          </div>
          <button onClick={handleSync} className="btn-primary">
            Sync Now
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Trash2 className="w-5 h-5 text-red-600" />
          <h2 className="font-semibold">Data Management</h2>
        </div>
        <p className="text-sm text-gray-600 mb-3">
          Clear all local data from your device. This will not affect synced data on the server.
        </p>
        <button
          onClick={handleClearData}
          className="btn-secondary bg-red-100 text-red-700 hover:bg-red-200"
        >
          Clear Local Data
        </button>
      </div>

      {/* Info Section */}
      <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
        <h2 className="font-semibold mb-2">About</h2>
        <div className="text-sm text-gray-700 space-y-1">
          <p>Daily Planner v1.0.0</p>
          <p>Progressive Web App for mobile and desktop</p>
          <p>Offline-first with server sync capability</p>
        </div>
      </div>

      {/* Save Message */}
      {saveMessage && (
        <div className={`fixed bottom-20 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg shadow-lg ${
          saveMessage.includes('Failed') || saveMessage.includes('failed')
            ? 'bg-red-500 text-white'
            : 'bg-green-500 text-white'
        }`}>
          {saveMessage}
        </div>
      )}
    </div>
  )
}
