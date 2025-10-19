const puppeteer = require('puppeteer-core');
const chromium = require('chrome-aws-lambda');

async function simpleVideoScraper() {
  let browser = null;

  try {
    browser = await puppeteer.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: await chromium.executablePath,
      headless: chromium.headless,
      ignoreHTTPSErrors: true,
    });

    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    // Try multiple URLs from batibot.org
    const urls = [
      'https://batibot.org/',
      'https://batibot.org/videos',
      'https://batibot.org/load_more_random.php?start=0&limit=20'
    ];

    let allVideos = [];

    for (const url of urls) {
      console.log(`Trying URL: ${url}`);
      
      try {
        await page.goto(url, {
          waitUntil: 'networkidle2',
          timeout: 30000
        });

        await page.waitForTimeout(3000);

        const videos = await page.evaluate(() => {
          const videos = [];
          
          // Get all possible media elements
          const elements = document.querySelectorAll(`
            video, 
            iframe, 
            source[type*="video"],
            [data-video-src],
            [data-video-url],
            a[href*=".mp4"],
            a[href*=".webm"],
            a[href*=".ogg"],
            a[href*="youtube"],
            a[href*="vimeo"]
          `);

          elements.forEach(el => {
            let videoUrl = el.src || el.href || el.getAttribute('data-video-src') || el.getAttribute('data-video-url');
            let title = el.getAttribute('title') || 
                       el.getAttribute('alt') ||
                       el.textContent?.trim() ||
                       'Video';
            
            if (videoUrl && !videoUrl.startsWith('javascript:')) {
              videos.push({
                type: el.tagName.toLowerCase(),
                videoUrl: videoUrl,
                title: title.substring(0, 100), // Limit title length
                outerHTML: el.outerHTML.substring(0, 200) // For debugging
              });
            }
          });

          return videos;
        });

        allVideos = [...allVideos, ...videos];
        console.log(`Found ${videos.length} videos on ${url}`);
        
        if (videos.length > 0) break; // Stop if we found videos

      } catch (error) {
        console.log(`Failed to scrape ${url}:`, error.message);
      }
    }

    console.log(`Total videos found: ${allVideos.length}`);
    return allVideos;

  } catch (error) {
    console.error('Error:', error);
    return [];
  } finally {
    if (browser !== null) {
      await browser.close();
    }
  }
}

module.exports = { simpleVideoScraper };