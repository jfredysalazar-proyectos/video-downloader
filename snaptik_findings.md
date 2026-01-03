# Hallazgos de Investigación de Snaptik

## Endpoint Descubierto

**URL Base**: `https://dev.snaptik.app`

## Cómo Funciona

1. Snaptik usa un endpoint propio en `dev.snaptik.app`
2. Hace una solicitud POST a `/` con el token de TikTok
3. Parsea la respuesta HTML con cheerio para extraer el token
4. El token se obtiene de un input con name="token"

## Implementación

```javascript
class SnapTikClient {
  constructor(config = {}) {
    this.axios = axios.create({
      baseURL: 'https://dev.snaptik.app',
      ...config,
    });
  }

  async get_token() {
    const { data } = await this.axios({
      url: '/'
    });
    const $ = cheerio.load(data);
    return $('input[name="token"]').val();
  }
}
```

## Notas

- Snaptik tiene su propia infraestructura de backend
- No usa APIs públicas de terceros
- El código está en: https://github.com/0x6a69616e/snaptik-app-api
- Usa axios + cheerio + form-data

## Conclusión

Para implementar TikTok de manera confiable, necesitaríamos:
1. Usar el endpoint de Snaptik directamente (puede tener rate limits)
2. O implementar nuestra propia infraestructura similar
3. O seguir buscando APIs de RapidAPI que funcionen

La solución más práctica es buscar una API de RapidAPI diferente que esté activa y funcional.
