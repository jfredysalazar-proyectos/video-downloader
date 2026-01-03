// TikTok API23 configuration

export interface TikTokVideoInfo {
  title: string;
  author: string;
  thumbnail: string;
  duration: string;
  downloadUrl: string;
}

/**
 * Obtiene información de un video de TikTok usando TikTok API23 de RapidAPI
 */
export async function getTikTokVideoInfo(url: string): Promise<TikTokVideoInfo> {
  try {
    console.log('[TikTok API23] Obteniendo información del video...');
    
    if (!process.env.RAPIDAPI_KEY) {
      throw new Error('RAPIDAPI_KEY no está configurada');
    }
    
    const apiUrl = `https://tiktok-api23.p.rapidapi.com/api/download/video?url=${encodeURIComponent(url)}`;
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'tiktok-api23.p.rapidapi.com',
        'x-rapidapi-key': process.env.RAPIDAPI_KEY
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('[TikTok API23] Error response:', response.status, errorText);
      throw new Error(`TikTok API23 error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('[TikTok API23] Respuesta recibida:', JSON.stringify(data, null, 2));
    
    // Parsear la respuesta de TikTok API23
    // Estructura de respuesta:
    // {
    //   "play": "URL sin marca de agua",
    //   "play_watermark": "URL con marca de agua"
    // }
    
    const downloadUrl = data.play || '';
    const title = data.title || 'Video de TikTok';
    const author = data.author || 'Desconocido';
    const thumbnail = data.thumbnail || data.cover || '';
    const duration = data.duration || '0:00';
    
    if (!downloadUrl) {
      console.error('[TikTok API23] No se encontró URL de descarga en la respuesta');
      throw new Error('No se pudo obtener la URL de descarga del video');
    }
    
    return {
      title,
      author,
      thumbnail,
      duration,
      downloadUrl
    };
  } catch (error) {
    console.error('[TikTok API23] Error al obtener información:', error);
    throw new Error(
      `Error al obtener información de TikTok: ${error instanceof Error ? error.message : 'Error desconocido'}`
    );
  }
}

/**
 * Obtiene la URL de descarga directa de un video de TikTok
 */
export async function getTikTokDownloadUrl(url: string): Promise<string> {
  try {
    console.log('[TikTok API23] Obteniendo URL de descarga...');
    
    const videoInfo = await getTikTokVideoInfo(url);
    
    if (!videoInfo.downloadUrl) {
      throw new Error('No se pudo obtener la URL de descarga');
    }
    
    return videoInfo.downloadUrl;
  } catch (error) {
    console.error('[TikTok API23] Error al obtener URL de descarga:', error);
    throw new Error(
      `Error al obtener URL de descarga de TikTok: ${error instanceof Error ? error.message : 'Error desconocido'}`
    );
  }
}
