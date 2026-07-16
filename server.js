const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const BASE_FILMES = 'C:/Users/ronal/Videos/MEUCINELOCAL-FILMES';
const BASE_SERIES = 'C:/Users/ronal/Videos/MEUCINELOCAL-SERIES';

const CAPA_PATTERNS = ['capa', 'poster', 'folder', 'thumb', 'icon', 'haloi'];

function hasCapaPattern(fileName) {
    var lowerFile = fileName.toLowerCase();
    for (var i = 0; i < CAPA_PATTERNS.length; i++) {
        if (lowerFile.indexOf(CAPA_PATTERNS[i]) !== -1) {
            return true;
        }
    }
    return false;
}

function isImageFile(fileName) {
    var ext = path.extname(fileName).toLowerCase();
    return ext === '.jpg' || ext === '.jpeg' || ext === '.png' || ext === '.webp';
}

function findCapa(folderPath) {
    try {
        var files = fs.readdirSync(folderPath);
        for (var i = 0; i < files.length; i++) {
            var file = files[i];
            if (hasCapaPattern(file) && isImageFile(file)) {
                return 'file://' + path.join(folderPath, file).replace(/\\/g, '/');
            }
        }
        for (var j = 0; j < files.length; j++) {
            var file2 = files[j];
            if (isImageFile(file2)) {
                return 'file://' + path.join(folderPath, file2).replace(/\\/g, '/');
            }
        }
    } catch (e) {
        console.error('Erro ao buscar capa:', e);
    }
    return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect fill="%231A1A1A" width="200" height="300"/><text x="100" y="150" text-anchor="middle" fill="%23666" font-size="14">Sem Capa</text></svg>';
}

function findVideoFile(folderPath) {
    try {
        const files = fs.readdirSync(folderPath);
        for (const file of files) {
            const ext = path.extname(file).toLowerCase();
            if (['.mp4', '.mkv', '.avi', '.mov', '.webm'].includes(ext)) {
                return 'file://' + path.join(folderPath, file).replace(/\\/g, '/');
            }
        }
    } catch (e) {
        console.error('Erro ao buscar vídeo:', e);
    }
    return null;
}

function getVideoTitle(fileName) {
    return fileName
        .replace(/\.(mp4|mkv|avi|mov|webm)$/i, '')
        .replace(/\[.*?\]/g, '')
        .replace(/\(.*?\)/g, '')
        .trim();
}

function listFilmes() {
    const result = [];
    try {
        const folders = fs.readdirSync(BASE_FILMES);
        for (const folder of folders) {
            const fullPath = path.join(BASE_FILMES, folder);
            if (fs.statSync(fullPath).isDirectory()) {
                const videoUrl = findVideoFile(fullPath);
                if (videoUrl) {
                    result.push({
                        titulo: folder,
                        videoUrl: videoUrl,
                        capa: findCapa(fullPath)
                    });
                }
            }
        }
    } catch (e) {
        console.error('Erro ao listar filmes:', e);
    }
    return result;
}

function listSeries() {
    const result = [];
    try {
        const folders = fs.readdirSync(BASE_SERIES);
        for (const folder of folders) {
            const fullPath = path.join(BASE_SERIES, folder);
            if (fs.statSync(fullPath).isDirectory()) {
                result.push({
                    titulo: folder,
                    folderPath: fullPath,
                    capa: findCapa(fullPath)
                });
            }
        }
    } catch (e) {
        console.error('Erro ao listar séries:', e);
    }
    return result;
}

function listEpisodios(temporadaPath) {
    const result = [];
    try {
        const files = fs.readdirSync(temporadaPath);
        const videoFiles = files.filter(f => {
            const ext = path.extname(f).toLowerCase();
            return ['.mp4', '.mkv', '.avi', '.mov', '.webm'].includes(ext);
        });
        
        videoFiles.sort((a, b) => a.localeCompare(b, undefined, {numeric: true, sensitivity: 'base'}));
        
        for (const file of videoFiles) {
            const fullPath = path.join(temporadaPath, file);
            result.push({
                titulo: getVideoTitle(file),
                subtitle: path.basename(file),
                videoUrl: 'file://' + fullPath.replace(/\\/g, '/'),
                capa: findCapa(temporadaPath)
            });
        }
    } catch (e) {
        console.error('Erro ao listar episódios:', e);
    }
    return result;
}

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'application/json');
    
    console.log('Request:', req.url);
    
    try {
        if (req.url === '/api/filmes') {
            res.end(JSON.stringify(listFilmes()));
        } else if (req.url === '/api/series') {
            res.end(JSON.stringify(listSeries()));
        } else if (req.url.startsWith('/api/series/episodios')) {
            const urlParts = new URL(req.url, 'http://localhost');
            const seriePath = urlParts.searchParams.get('path');
            if (seriePath) {
                res.end(JSON.stringify(listEpisodios(decodeURIComponent(seriePath))));
            } else {
                res.end(JSON.stringify([]));
            }
        } else {
            res.statusCode = 404;
            res.end(JSON.stringify({error: 'Not found'}));
        }
    } catch (e) {
        console.error('Erro:', e);
        res.statusCode = 500;
        res.end(JSON.stringify({error: e.message}));
    }
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando em http://0.0.0.0:${PORT}`);
    console.log(`Base Filmes: ${BASE_FILMES}`);
    console.log(`Base Séries: ${BASE_SERIES}`);
});
