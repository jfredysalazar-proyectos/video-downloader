import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const apiToken = process.env.APIFY_API_TOKEN;
const actorId = 'clockworks/tiktok-scraper';
const url = 'https://www.tiktok.com/@charlidamelio/video/7016547146905390341';

console.log('Testing Apify TikTok actor...');
console.log('Actor ID:', actorId);
console.log('Token:', apiToken ? 'Present (length: ' + apiToken.length + ')' : 'Missing');

try {
  console.log('\nMaking request to Apify API...');
  const response = await axios.post(
    `https://api.apify.com/v2/acts/${actorId}/runs?token=${apiToken}&waitForFinish=60`,
    {
      postURLs: [url],
      resultsPerPage: 1,
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 65000,
    }
  );
  console.log('Success! Status:', response.status);
  console.log('Response data:', JSON.stringify(response.data, null, 2));
} catch (error) {
  console.error('\nError occurred:');
  console.error('Status:', error.response?.status, error.response?.statusText);
  console.error('URL:', error.config?.url);
  console.error('Error data:', JSON.stringify(error.response?.data, null, 2));
}
