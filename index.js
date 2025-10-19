const express = require('express');
const { simpleVideoScraper } = require('./simpleVideoScraper');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Enable CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    next();
});

app.get('/', (req, res) => {
  res.json({ 
    message: 'Video Scraper API is running!',
    endpoints: {
      '/scrape': 'GET - Scrape videos with optional parameters',
      '/scrape?start=0&limit=10': 'GET - Scrape videos with custom start and limit'
    },
    parameters: {
      'start': 'Starting index (default: 0)',
      'limit': 'Number of items to fetch (default: 10)'
    }
  });
});

// GET endpoint with query parameters
app.get('/scrape', async (req, res) => {
  try {
    // Get parameters from query string with defaults
    const start = parseInt(req.query.start) || 0;
    const limit = parseInt(req.query.limit) || 10;
    
    console.log(`Starting scrape with start=${start}, limit=${limit}...`);
    
    const videos = await simpleVideoScraper(start, limit);
    
    res.json({
      success: true,
      parameters: {
        start: start,
        limit: limit
      },
      count: videos.length,
      data: videos
    });
  } catch (error) {
    console.error('Scraping error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST endpoint for backward compatibility
app.post('/scrape', async (req, res) => {
  try {
    // Get parameters from request body with defaults
    const start = parseInt(req.body.start) || 0;
    const limit = parseInt(req.body.limit) || 10;
    
    console.log(`Starting scrape with start=${start}, limit=${limit}...`);
    
    const videos = await simpleVideoScraper(start, limit);
    
    res.json({
      success: true,
      parameters: {
        start: start,
        limit: limit
      },
      count: videos.length,
      data: videos
    });
  } catch (error) {
    console.error('Scraping error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Handle OPTIONS for CORS preflight
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.sendStatus(200);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});