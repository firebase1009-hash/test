const express = require('express');
const { simpleVideoScraper } = require('./simpleVideoScraper');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ 
    message: 'Video Scraper API is running!',
    endpoints: {
      '/scrape': 'POST - Scrape videos from target URL'
    }
  });
});

app.post('/scrape', async (req, res) => {
  try {
    console.log('Starting scrape...');
    const videos = await simpleVideoScraper();
    
    res.json({
      success: true,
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

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});