# Daily Planner - Setup Instructions

## Development Setup

### Prerequisites
- XAMPP (Apache + MySQL + PHP)
- Node.js (v18 or higher)
- npm or yarn

### Installation Steps

1. **Install Dependencies**
   ```powershell
   cd c:\xampp\htdocs\daily-planner
   npm install
   ```

2. **Set up Database**
   - Start XAMPP and ensure Apache and MySQL are running
   - Open phpMyAdmin (http://localhost/phpmyadmin)
   - Import the database schema:
     - Click "Import"
     - Select `database/schema.sql`
     - Click "Go"

3. **Start Development Server**
   ```powershell
   npm run dev
   ```
   The app will be available at http://localhost:3000

4. **API Configuration**
   The Vite dev server is configured to proxy `/api` requests to `http://localhost/api`
   Make sure XAMPP Apache is running on port 80.

## Using the App

### AI Assistant
1. Go to Settings page
2. Enter your OpenAI API key (get from https://platform.openai.com/api-keys)
3. Click the sparkle icon to open AI Assistant
4. Describe your day and let AI create your schedule

### Features
- **Daily View**: See and manage tasks/events by day with 5-minute time slots
- **Weekly View**: Overview of the entire week
- **Monthly View**: Calendar view of the month
- **Offline Mode**: Works offline with IndexedDB storage
- **Sync**: Sync data with MySQL server when online

## Building for Production

1. **Build the Static Files**
   ```powershell
   npm run build
   ```
   This creates a `dist` folder with all static files.

2. **Deploy to Hosting**
   - Upload contents of `dist/` folder to your web root
   - Upload `api/` folder to your web root
   - Import `database/schema.sql` to your MySQL database
   - Update `api/index.php` with your production database credentials

3. **Directory Structure on Server**
   ```
   your-domain.com/
   ├── index.html (from dist/)
   ├── assets/ (from dist/)
   ├── api/
   │   └── index.php
   └── ... (other dist files)
   ```

## PWA Installation

On mobile devices:
- Chrome: "Add to Home Screen"
- Safari: Share → "Add to Home Screen"

The app will work offline and feel like a native app!

## API Endpoints

- `GET /api/tasks?date=YYYY-MM-DD` - Get tasks for date
- `POST /api/tasks` - Create task
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task
- `GET /api/events?date=YYYY-MM-DD` - Get events for date
- `POST /api/events` - Create event
- `PUT /api/events/{id}` - Update event
- `DELETE /api/events/{id}` - Delete event
- `POST /api/sync` - Sync local data to server
- `GET /api/settings` - Get settings
- `POST /api/settings` - Update settings

## Troubleshooting

### CORS Issues
If you encounter CORS issues, ensure Apache is configured to allow cross-origin requests or the app is served from the same domain as the API.

### Database Connection
- Check MySQL is running in XAMPP
- Verify credentials in `api/index.php`
- Ensure database `daily_planner` exists

### Build Issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`
