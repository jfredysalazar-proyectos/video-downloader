import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const apiToken = process.env.APIFY_API_TOKEN;
const actorId = 'clockworks/tiktok-video-scraper';
const url = 'https://www.tiktok.com/@charlidamelio/video/7016547146905390341';

console.log('Testing TikTok Video Scraper actor (quick test)...');
console.log('Actor ID:', actorId);

try {
  console.log('\nMaking request to Apify API (waitForFinish=0)...');
  const response = await axios.post(
    `https://api.apify.com/v2/acts/${actorId}/runs?token=${apiToken}`,
    {
      postURLs: [url],
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    }
  );
  
  console.log('Success! Status:', response.status);
  console.log('Run ID:', response.data?.data?.id);
  console.log('Status:', response.data?.data?.status);
  console.log('Actor exists and is accessible!');
} catch (error) {
  console.error('\nError occurred:');
  console.error('Status:', error.response?.status, error.response?.statusText);
  console.error('Error message:', error.response?.data?.error?.message);
}
