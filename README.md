# Meu Cine Local

![Banner](screenshots/MenuMeuCineLocal.png)

Aplicação de streaming pessoal para Smart TV Samsung (Tizen OS).

## Funcionalidades

- **Home**: Menu principal com categorias Filmes e Séries
- **Catálogo**: Grid responsivo com capas de filmes e séries
- **Player**: Reprodução de vídeo com controles nativos
- **Navegação**: Suporte completo ao controle remoto (D-pad)

## Screenshots

| Menu Principal | Lista de Filmes |
|----------------|-----------------|
| ![Menu](screenshots/MenuMeuCineLocal.png) | ![Filmes](screenshots/PageFilmesListar.png) |

| Lista de Séries | Séries com Temporadas |
|-----------------|----------------------|
| ![Séries](screenshots/PageSeriesListar.png) | ![Temporadas](screenshots/PageSeriesListarTemporada.png) |

## Tecnologias

- HTML5, CSS3, JavaScript (Vanilla)
- Tizen SDK (TV Samsung)
- API REST para consumo de conteúdo

## API

A aplicação consome uma API REST expecting endpoints:
- `GET /api/filmes` - Lista de filmes
- `GET /api/series` - Lista de séries

**Estrutura dos itens:**
```json
{
  "titulo": "Nome do Filme",
  "videoUrl": "http://exemplo.com/video.mp4",
  "capa": "http://exemplo.com/capa.jpg"
}
```

## Configuração

Edite `js/main.js` linha 13 para apontar para seu servidor de API:
```javascript
var API_BASE = 'http://192.168.0.38:3000';
```

## Layout

- Resolução: 1920x1080 (Full HD)
- Screens: Home, Filmes, Séries, Player

## Autor

Desenvolvido para TV Samsung Tizen.
