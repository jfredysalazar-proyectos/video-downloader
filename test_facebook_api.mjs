import axios from 'axios';

const testUrl = 'https://www.facebook.com/watch?v=1234567890';
const apiKey = process.env.RAPIDAPI_KEY;

console.log('Testing Facebook API...');
console.log('Test URL:', testUrl);
console.log('API Key exists:', !!apiKey);

try {
  const response = await axios.post(
    "https://facebook-story-saver-and-video-downloader.p.rapidapi.com/",
    `url=${encodeURIComponent(testUrl)}`,
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "x-rapidapi-host": "facebook-story-saver-and-video-downloader.p.rapidapi.com",
        "x-rapidapi-key": apiKey,
      },
      timeout: 30000,
    }
  );

  console.log('\nSuccess!');
  console.log('Status:', response.status);
  console.log('Response:', JSON.stringify(response.data, null, 2));
} catch (error) {
  console.error('\nError occurred:');
  console.error('Status:', error.response?.status);
  console.error('Message:', error.message);
  console.error('Response data:', JSON.stringify(error.response?.data, null, 2));
}
