import { Tiktok } from '@tobyg74/tiktok-api-dl';

const testUrl = 'https://www.tiktok.com/@charlidamelio/video/7016547146905390341';

console.log('Testing @tobyg74/tiktok-api-dl library...');
console.log('Test URL:', testUrl);

try {
  const result = await Tiktok.Downloader(testUrl, {
    version: "v3" // v1, v2, v3 available
  });
  
  console.log('\nSuccess!');
  console.log('Result:', JSON.stringify(result, null, 2));
} catch (error) {
  console.error('\nError occurred:', error.message);
  console.error('Stack:', error.stack);
}
