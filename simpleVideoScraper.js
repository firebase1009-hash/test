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

    const url = 'https://batibot.org/load_more_random.php?start=0&limit=20';
    console.log('Navigating to:', url);
    
    await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });

    await page.waitForTimeout(3000);

    const videoData = await page.evaluate(() => {
      const videos = [];
      const videoElements = document.querySelectorAll('video, iframe');
      
      videoElements.forEach(video => {
        let title = video.getAttribute('title') || 
                   video.getAttribute('alt') ||
                   video.getAttribute('data-title');
        
        const videoUrl = video.src || video.getAttribute('src');
        const thumbnail = video.poster || video.getAttribute('poster');

        if (videoUrl && thumbnail && title) {
          videos.push({
            type: video.tagName.toLowerCase(),
            videoUrl: videoUrl,
            thumbnail: thumbnail,
            title: title
          });
        }
      });

      return videos;
    });

    console.log(`Found ${videoData.length} videos`);
    return videoData;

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