// Download All in One API configuration

export interface FacebookVideoInfo {
  title: string;
  author: string;
  thumbnail: string;
  duration: number;
  downloadUrl: string;
}

/**
 * Obtiene información de un video de Facebook usando Download All in One API de RapidAPI
 */
export async function getFacebookVideoInfo(url: string): Promise<FacebookVideoInfo> {
  try {
    console.log('[Facebook API] Obteniendo información del video...');
    
    if (!process.env.RAPIDAPI_KEY) {
      throw new Error('RAPIDAPI_KEY no está configurada');
    }
    
    const apiUrl = `https://instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com/get-info-rapidapi?url=${encodeURIComponent(url)}`;
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com',
        'x-rapidapi-key': process.env.RAPIDAPI_KEY
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Facebook API] Error response:', response.status, errorText);
      throw new Error(`Facebook API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('[Facebook API] Respuesta recibida:', JSON.stringify(data, null, 2));
    
    // Parsear la respuesta de Download All in One API
    const downloadUrl = data.download_url || data.downloadUrl || data.url || data.video_url || '';
    const title = data.title || data.caption || 'Video de Facebook';
    const author = data.author || data.username || data.owner || 'Desconocido';
    const thumbnail = data.thumb || data.thumbnail || data.thumbnail_url || data.cover || '';
    const duration = data.duration || data.duration_s || 0;
    
    if (!downloadUrl) {
      console.error('[Facebook API] No se encontró URL de descarga en la respuesta');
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
    console.error('[Facebook API] Error al obtener información:', error);
    throw new Error(
      `Error al obtener información de Facebook: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Verifica si la API de Facebook está configurada correctamente
 */
export function isFacebookApiConfigured(): boolean {
  return !!process.env.RAPIDAPI_KEY;
}
