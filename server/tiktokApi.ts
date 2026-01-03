import axios from 'axios';
import * as cheerio from 'cheerio';
import FormData from 'form-data';

/**
 * Cliente para descargar videos de TikTok usando el endpoint de Snaptik
 * Basado en: https://github.com/0x6a69616e/snaptik-app-api
 */

export interface TikTokVideoInfo {
  title: string;
  thumbnail: string;
  downloadUrl: string;
  duration?: number;
  author?: string;
}

class SnapTikClient {
  private axios;

  constructor() {
    this.axios = axios.create({
      baseURL: 'https://snaptik.app',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
  }

  async getToken(): Promise<string> {
    const { data } = await this.axios.get('/');
    const $ = cheerio.load(data);
    const token = $('input[name="token"]').val();
    
    if (!token) {
      throw new Error('Failed to get token from Snaptik');
    }
    
    return token as string;
  }

  async download(url: string): Promise<TikTokVideoInfo> {
    try {
      // Obtener token
      const token = await this.getToken();

      // Crear FormData
      const formData = new FormData();
      formData.append('url', url);
      formData.append('token', token);

      // Hacer solicitud POST
      const { data } = await this.axios.post('/abc2.php', formData, {
        headers: {
          ...formData.getHeaders(),
          'Referer': 'https://snaptik.app/'
        }
      });

      // Parsear respuesta HTML
      const $ = cheerio.load(data);
      
      // Extraer información del video
      const downloadLink = $('.download-file').first().attr('href');
      const thumbnail = $('img').first().attr('src') || '';
      const title = $('h3').first().text().trim() || 'TikTok Video';
      
      if (!downloadLink) {
        throw new Error('No download link found in response');
      }

      return {
        title,
        thumbnail,
        downloadUrl: downloadLink,
        author: 'TikTok User'
      };
    } catch (error: any) {
      console.error('[TikTok Snaptik] Error:', error.message);
      throw new Error(`Failed to download TikTok video: ${error.message}`);
    }
  }
}

const snaptikClient = new SnapTikClient();

export async function getTikTokVideoInfo(url: string): Promise<TikTokVideoInfo> {
  return snaptikClient.download(url);
}
