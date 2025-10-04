# Vera's Birthday Wikipedia Gift App

A fake Wikipedia app for Vera Van de Seyp with a unique gift-giving system. Users can explore real Wikipedia articles and give their journey as gifts to Vera.

## Features

- **Fake Wikipedia Interface**: Looks and feels exactly like real Wikipedia
- **Real Wikipedia Integration**: Fetches actual Wikipedia articles
- **Gift System**: Users can give their exploration path as gifts to Vera
- **Hardcoded Vera Page**: Beautiful Wikipedia-style page with sidebar and proper formatting
- **Real-time Updates**: Vera's page updates automatically when gifts are received

## How It Works

1. **Start at Vera's Page**: The app opens to Vera Van de Seyp's personalized Wikipedia page
2. **Explore Wikipedia**: Click on links or search for real Wikipedia articles
3. **Gift Button**: On any non-Vera page, a "Give this to Vera as a gift" button appears
4. **Track Journey**: The app tracks your path through Wikipedia articles
5. **Send Gift**: Click the gift button to add your journey to Vera's gift collection
6. **Auto-Update**: Vera's page automatically updates to show new gifts

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone or download this repository**
   ```bash
   cd vera-bday
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### No API Keys Required

The app works completely without any API keys! Vera's page is beautifully hardcoded with her real information and looks exactly like a Wikipedia article.

## API Endpoints

- `GET /` - Main app page
- `GET /api/vera` - Get Vera's page content
- `GET /api/wikipedia/:title` - Get Wikipedia article
- `POST /api/gift` - Send a gift to Vera
- `GET /api/gifts` - Get all gifts

## Technical Details

### Backend (Node.js/Express)
- **Wikipedia API**: Fetches real Wikipedia articles using the REST API
- **Hardcoded Vera Page**: Beautiful Wikipedia-style page with sidebar
- **In-memory Storage**: Gifts are stored in memory (use a database for production)
- **CORS Enabled**: Allows cross-origin requests

### Frontend (Vanilla JavaScript)
- **Wikipedia Styling**: CSS that mimics Wikipedia's design
- **Path Tracking**: JavaScript tracks user navigation through articles
- **Real-time Updates**: Auto-refreshes Vera's page every 30 seconds
- **Responsive Design**: Works on desktop and mobile

### Key Features
- **Gift Button**: Animated, pulsing button that appears on non-Vera pages
- **Path Tracking**: Records the sequence of articles visited
- **Success Messages**: Animated feedback when gifts are sent
- **Loading States**: Smooth loading indicators
- **Error Handling**: Graceful error messages for failed requests

## Customization

### Adding More Wikipedia Links
Edit `public/index.html` to add more navigation links:
```html
<a href="#" class="nav-link" onclick="searchArticle('Your Article')">Your Article</a>
```

### Styling
Modify `public/style.css` to change the appearance. The app uses Wikipedia's color scheme and typography.

### Content Generation
Edit the `generateVeraContent()` function in `server.js` to customize how Vera's page content is generated.

## Production Deployment

For production deployment:

1. **Use a Database**: Replace in-memory storage with a proper database (MongoDB, PostgreSQL, etc.)
2. **Environment Variables**: Set up proper environment variable management
3. **Error Handling**: Add comprehensive error logging
4. **Rate Limiting**: Add rate limiting for API calls
5. **Security**: Add proper authentication if needed

## Troubleshooting

### Common Issues

1. **Wikipedia API Errors**: The Wikipedia API is free but has rate limits
2. **Claude API Errors**: Check your API key and quota
3. **CORS Issues**: Make sure CORS is enabled in the server
4. **Port Conflicts**: Change the PORT environment variable if needed

### Debug Mode

Set `NODE_ENV=development` for additional logging and debugging information.

## License

MIT License - Feel free to use this for your own birthday gift apps!

## Contributing

This is a birthday gift app, but feel free to fork and modify for your own use!
