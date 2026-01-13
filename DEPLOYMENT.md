# Deployment Checklist

## Pre-Deployment
- [ ] Test the app locally with `npm run dev`
- [ ] Test database connection
- [ ] Test AI assistant with API key
- [ ] Test offline functionality
- [ ] Build production files with `npm run build`

## Production Server Setup
- [ ] Upload `dist/` folder contents to web root
- [ ] Upload `api/` folder to web root
- [ ] Create MySQL database
- [ ] Import `database/schema.sql`
- [ ] Update `api/index.php` with production database credentials:
  ```php
  define('DB_HOST', 'your-host');
  define('DB_USER', 'your-user');
  define('DB_PASS', 'your-password');
  define('DB_NAME', 'daily_planner');
  ```

## Post-Deployment Testing
- [ ] Test API endpoints: `/api/tasks`, `/api/events`
- [ ] Test creating tasks and events
- [ ] Test AI assistant
- [ ] Test PWA installation on mobile
- [ ] Test offline mode
- [ ] Test sync functionality

## Security (Optional but Recommended)
- [ ] Add authentication to API endpoints
- [ ] Use HTTPS
- [ ] Implement rate limiting for AI requests
- [ ] Add input validation and sanitization
- [ ] Set up proper CORS headers

## Performance Optimization
- [ ] Enable gzip compression on server
- [ ] Set proper cache headers
- [ ] Optimize images if needed
- [ ] Consider CDN for static assets

## Monitoring
- [ ] Set up error logging
- [ ] Monitor API usage
- [ ] Track OpenAI API costs
