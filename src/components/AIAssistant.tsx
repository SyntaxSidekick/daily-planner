import { useState } from 'react'
import { X, Sparkles, Loader2 } from 'lucide-react'
import { usePlannerStore } from '@/store/planner'
import { getSetting } from '@/lib/db'
import { AIResponse } from '@/types'

interface AIAssistantProps {
  onClose: () => void
}

export default function AIAssistant({ onClose }: AIAssistantProps) {
  const [prompt, setPrompt] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [response, setResponse] = useState('')
  const { selectedDate, addTask, addEvent } = usePlannerStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim() || isLoading) return

    setIsLoading(true)
    setResponse('')

    try {
      const apiKey = await getSetting('openai_api_key')
      
      if (!apiKey) {
        setResponse('Please set your OpenAI API key in Settings first.')
        setIsLoading(false)
        return
      }

      const systemPrompt = `You are an AI assistant helping to plan someone's day. 
The user will tell you what they want to accomplish today (${selectedDate}). 
You should create a structured schedule with tasks and events.

IMPORTANT: Respond ONLY with valid JSON in this exact format:
{
  "tasks": [
    {
      "title": "Task title",
      "description": "Optional description",
      "startTime": "${selectedDate}THH:mm:00",
      "endTime": "${selectedDate}THH:mm:00",
      "date": "${selectedDate}",
      "completed": false,
      "color": "#3B82F6",
      "category": "Work"
    }
  ],
  "events": [
    {
      "title": "Event title",
      "description": "Optional description",
      "startTime": "${selectedDate}THH:mm:00",
      "endTime": "${selectedDate}THH:mm:00",
      "date": "${selectedDate}",
      "location": "Optional location",
      "color": "#10B981",
      "category": "Meeting"
    }
  ],
  "message": "Brief confirmation message"
}

Use tasks for work items, todos, and activities. Use events for meetings, appointments, and time-blocked activities.
Schedule items in 5-minute increments. Be realistic about time estimates.
Use different colors from: #3B82F6 (blue), #8B5CF6 (purple), #EC4899 (pink), #EF4444 (red), #F97316 (orange), #EAB308 (yellow), #10B981 (green), #14B8A6 (teal), #6366F1 (indigo).`

      const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 2000
        })
      })

      if (!openaiResponse.ok) {
        const error = await openaiResponse.json()
        throw new Error(error.error?.message || 'Failed to get AI response')
      }

      const data = await openaiResponse.json()
      const aiMessage = data.choices[0].message.content

      // Parse the AI response
      const aiData: AIResponse = JSON.parse(aiMessage)

      // Add tasks and events to the store
      for (const task of aiData.tasks || []) {
        await addTask(task)
      }

      for (const event of aiData.events || []) {
        await addEvent(event)
      }

      setResponse(aiData.message || `Created ${aiData.tasks?.length || 0} tasks and ${aiData.events?.length || 0} events for your day!`)
      setPrompt('')
      
      // Auto-close after 3 seconds
      setTimeout(() => {
        onClose()
      }, 3000)

    } catch (error: any) {
      console.error('AI error:', error)
      setResponse(`Error: ${error.message || 'Failed to process your request. Please try again.'}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-md sm:rounded-lg max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-primary-600 to-purple-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6" />
            <h2 className="text-lg font-semibold">AI Assistant</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          <p className="text-sm text-gray-600 mb-4">
            Tell me what you want to accomplish today, and I'll create a structured schedule for you!
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">What do you want to do today?</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="input-field"
                rows={6}
                placeholder="Example: I need to finish the project proposal, have a team meeting at 2pm, workout for 30 minutes, and prepare dinner."
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={!prompt.trim() || isLoading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Planning your day...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Plan My Day
                </>
              )}
            </button>
          </form>

          {response && (
            <div className={`mt-4 p-4 rounded-lg ${
              response.startsWith('Error') 
                ? 'bg-red-50 text-red-800 border border-red-200' 
                : 'bg-green-50 text-green-800 border border-green-200'
            }`}>
              <p className="text-sm">{response}</p>
            </div>
          )}

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-sm mb-2">💡 Tips:</h3>
            <ul className="text-xs space-y-1 text-gray-700">
              <li>• Be specific about times if you have fixed appointments</li>
              <li>• Mention priorities and deadlines</li>
              <li>• Include breaks and personal time</li>
              <li>• The AI will create realistic time blocks</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
