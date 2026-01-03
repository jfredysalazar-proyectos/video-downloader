import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const testUrl = 'https://www.tiktok.com/@charlidamelio/video/7016547146905390341';

console.log('Testing TikTok Downloader API (7sCORP) on RapidAPI...');
console.log('Test URL:', testUrl);

try {
  const response = await axios.get(
    'https://tiktok-downloader-download-tiktok-videos-without-watermark.p.rapidapi.com/rich_response/index',
    {
      params: {
        url: testUrl,
      },
      headers: {
        'x-rapidapi-host': 'tiktok-downloader-download-tiktok-videos-without-watermark.p.rapidapi.com',
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
      timeout: 30000,
    }
  );
  
  console.log('\nSuccess! Status:', response.status);
  console.log('Response data:', JSON.stringify(response.data, null, 2));
} catch (error) {
  console.error('\nError occurred:');
  console.error('Status:', error.response?.status);
  console.error('Status Text:', error.response?.statusText);
  console.error('Error data:', JSON.stringify(error.response?.data, null, 2));
}
