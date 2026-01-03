import axios from 'axios';
import * as cheerio from 'cheerio';
import FormData from 'form-data';

const client = axios.create({
  baseURL: 'https://snaptik.app',
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  }
});

async function test() {
  try {
    // 1. Get token
    console.log('1. Getting token...');
    const { data: homePage } = await client.get('/');
    const $ = cheerio.load(homePage);
    const token = $('input[name="token"]').val();
    console.log('Token:', token);

    // 2. Submit video URL
    console.log('\n2. Submitting video URL...');
    const formData = new FormData();
    formData.append('url', 'https://www.tiktok.com/@zachking/video/7137878043831913771');
    formData.append('token', token);

    const { data: resultPage } = await client.post('/abc2.php', formData, {
      headers: {
        ...formData.getHeaders(),
        'Referer': 'https://snaptik.app/'
      }
    });

    // 3. Parse result
    console.log('\n3. Parsing result...');
    const $result = cheerio.load(resultPage);
    
    // Try different selectors
    console.log('\nTrying selector: .download-file');
    console.log($result('.download-file').length, 'elements found');
    
    console.log('\nTrying selector: a[href*="download"]');
    console.log($result('a[href*="download"]').length, 'elements found');
    
    console.log('\nTrying selector: a.btn');
    console.log($result('a.btn').length, 'elements found');
    
    // Print all links
    console.log('\n4. All links in response:');
    $result('a').each((i, el) => {
      const href = $result(el).attr('href');
      const text = $result(el).text().trim();
      const classes = $result(el).attr('class');
      console.log(`Link ${i}: href="${href}" class="${classes}" text="${text}"`);
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

test();
