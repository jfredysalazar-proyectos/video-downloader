import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const apiToken = process.env.APIFY_API_TOKEN;
const actorId = 'clockworks/tiktok-video-scraper';
const url = 'https://www.tiktok.com/@charlidamelio/video/7016547146905390341';

console.log('Testing TikTok Video Scraper actor...');
console.log('Actor ID:', actorId);

try {
  console.log('\nMaking request to Apify API...');
  const response = await axios.post(
    `https://api.apify.com/v2/acts/${actorId}/runs?token=${apiToken}&waitForFinish=60`,
    {
      postURLs: [url],
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 65000,
    }
  );
  
  console.log('Success! Status:', response.status);
  console.log('Run ID:', response.data?.data?.id);
  console.log('Status:', response.data?.data?.status);
  console.log('Dataset ID:', response.data?.data?.defaultDatasetId);
  
  if (response.data?.data?.defaultDatasetId) {
    console.log('\nFetching results...');
    const datasetId = response.data.data.defaultDatasetId;
    const resultsResponse = await axios.get(
      `https://api.apify.com/v2/datasets/${datasetId}/items?token=${apiToken}`,
      { timeout: 10000 }
    );
    console.log('Results count:', resultsResponse.data?.length || 0);
    if (resultsResponse.data?.length > 0) {
      console.log('First result:', JSON.stringify(resultsResponse.data[0], null, 2));
    }
  }
} catch (error) {
  console.error('\nError occurred:');
  console.error('Status:', error.response?.status, error.response?.statusText);
  console.error('URL:', error.config?.url);
  console.error('Error data:', JSON.stringify(error.response?.data, null, 2));
}
