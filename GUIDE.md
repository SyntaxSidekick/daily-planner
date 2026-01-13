# Daily Planner - Complete Development Environment

## 🎉 Setup Complete!

Your complete daily planner application is ready with:
- ✅ Vite + React + TypeScript
- ✅ TailwindCSS (mobile-first design)
- ✅ IndexedDB for offline storage
- ✅ MySQL database with PHP API
- ✅ PWA with service worker
- ✅ AI Assistant integration (OpenAI)
- ✅ Daily/Weekly/Monthly views
- ✅ 5-minute time slot increments

## 🚀 Quick Start Guide

### Step 1: Start XAMPP Services
1. Open XAMPP Control Panel
2. Start **Apache** (for PHP API)
3. Start **MySQL** (for database)

### Step 2: Set Up Database
1. Open phpMyAdmin: http://localhost/phpmyadmin
2. Click "Import" tab
3. Choose file: `database/schema.sql`
4. Click "Go"
5. Database `daily_planner` will be created with tables

### Step 3: Start Development Server
```powershell
npm run dev
```
The app will open at http://localhost:3000

### Step 4: Configure AI Assistant
1. Get OpenAI API key from https://platform.openai.com/api-keys
2. In the app, go to Settings (bottom navigation)
3. Enter your API key and click Save
4. Click the sparkle ✨ icon to use AI Assistant

## 📱 Features

### Daily View
- Scroll through 24 hours in 5-minute increments
- Add tasks and events at any time slot
- Check off completed tasks
- Color-code items by category

### Weekly View
- See all 7 days at a glance
- Quick overview of tasks and events
- Navigate between weeks

### Monthly View
- Calendar grid layout
- Item count badges on each day
- Navigate between months

### AI Assistant
- Describe your day in natural language
- AI creates structured schedule automatically
- Smart time blocking
- Realistic time estimates

### Offline Support
- Works completely offline via IndexedDB
- Automatic sync when online
- PWA installation for mobile

## 🏗️ Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: TailwindCSS
- **State**: Zustand
- **Storage**: IndexedDB (idb library)
- **Routing**: React Router
- **Build**: Vite
- **PWA**: vite-plugin-pwa

### Backend
- **API**: PHP 8+ RESTful API
- **Database**: MySQL 8+
- **Server**: Apache (XAMPP)

### Data Flow
1. **Offline-first**: Data saved to IndexedDB immediately
2. **Background sync**: Periodically syncs to MySQL
3. **Conflict resolution**: Last-write-wins strategy
4. **AI Integration**: Client-side API calls to OpenAI

## 📁 Project Structure

```
daily-planner/
├── src/
│   ├── components/
│   │   ├── Layout.tsx          # Main app layout with navigation
│   │   ├── TimeGrid.tsx        # Time slot grid with tasks/events
│   │   └── AIAssistant.tsx     # AI chat interface
│   ├── pages/
│   │   ├── DailyView.tsx       # Daily planner view
│   │   ├── WeeklyView.tsx      # Weekly overview
│   │   ├── MonthlyView.tsx     # Monthly calendar
│   │   └── Settings.tsx        # App settings
│   ├── lib/
│   │   ├── db.ts               # IndexedDB operations
│   │   └── utils.ts            # Helper functions
│   ├── store/
│   │   └── planner.ts          # Zustand state management
│   ├── types/
│   │   └── index.ts            # TypeScript interfaces
│   ├── App.tsx                 # Root component
│   ├── main.tsx                # Entry point
│   └── index.css               # Global styles
├── api/
│   └── index.php               # PHP REST API
├── database/
│   └── schema.sql              # MySQL schema
├── public/                      # Static assets
└── ... (config files)
```

## 🔌 API Endpoints

### Tasks
- `GET /api/tasks?date=YYYY-MM-DD` - Get tasks by date
- `GET /api/tasks?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` - Get date range
- `POST /api/tasks` - Create task
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task

### Events
- `GET /api/events?date=YYYY-MM-DD` - Get events by date
- `POST /api/events` - Create event
- `PUT /api/events/{id}` - Update event
- `DELETE /api/events/{id}` - Delete event

### Sync
- `POST /api/sync` - Sync local data to server

### Settings
- `GET /api/settings` - Get all settings
- `POST /api/settings` - Update settings

## 🎨 Customization

### Colors
Edit `src/lib/utils.ts` to add more colors:
```typescript
export const COLORS = [
  { name: 'Your Color', value: '#HEX' },
  // ...
]
```

### Time Slots
Edit `src/lib/utils.ts` to change increment:
```typescript
// Change from 5 to 15 for 15-minute slots
for (let minute = 0; minute < 60; minute += 5) {
```

### AI Model
Edit `src/components/AIAssistant.tsx`:
```typescript
model: 'gpt-4o-mini', // or 'gpt-4o' for better quality
```

## 🔐 Security Considerations

### For Production
1. **Add Authentication**: Protect API endpoints
2. **Sanitize Inputs**: Validate all user inputs
3. **Use HTTPS**: Encrypt data in transit
4. **Environment Variables**: Store API keys securely
5. **Rate Limiting**: Prevent API abuse
6. **SQL Injection**: Use prepared statements (already implemented)

### API Key Storage
- Development: Stored in IndexedDB
- Production: Consider server-side proxy for AI requests

## 📊 Database Schema

### tasks table
- id, title, description
- start_time, end_time, date
- completed, color, category
- created_at, updated_at

### events table
- id, title, description
- start_time, end_time, date
- location, color, category
- created_at, updated_at

### settings table
- setting_key, setting_value
- updated_at

## 🐛 Troubleshooting

### Issue: CORS errors
**Solution**: Ensure Vite dev server is proxying to Apache, or serve from same domain

### Issue: Database connection failed
**Solution**: 
- Check MySQL is running
- Verify credentials in `api/index.php`
- Ensure database exists

### Issue: AI not working
**Solution**:
- Verify API key is correct
- Check browser console for errors
- Ensure you have OpenAI API credits

### Issue: PWA not installing
**Solution**:
- Must use HTTPS (or localhost)
- Check service worker registration
- Clear browser cache

## 🚢 Deployment

### Build for Production
```powershell
npm run build
# or use the build script
.\build.ps1
```

### Deploy Files
1. Upload `dist/*` to web root
2. Upload `api/` folder
3. Import database schema
4. Update DB credentials in `api/index.php`

See `DEPLOYMENT.md` for detailed checklist.

## 📈 Future Enhancements

Ideas for expansion:
- [ ] Recurring tasks/events
- [ ] Multiple user support with authentication
- [ ] Calendar sharing
- [ ] Export to Google Calendar/iCal
- [ ] Voice input for AI assistant
- [ ] Reminders and notifications
- [ ] Dark mode
- [ ] Analytics and insights
- [ ] Templates for common schedules
- [ ] Drag-and-drop time slots

## 📝 License

This project is open source and available for personal and commercial use.

## 🆘 Support

For issues or questions:
1. Check the README and DEPLOYMENT docs
2. Review browser console for errors
3. Check XAMPP error logs
4. Verify database connection

## 🎓 Learning Resources

- React: https://react.dev
- TypeScript: https://www.typescriptlang.org
- TailwindCSS: https://tailwindcss.com
- PWA: https://web.dev/progressive-web-apps
- OpenAI API: https://platform.openai.com/docs

---

**Enjoy your new AI-powered daily planner! 🎉**
