var currentScreen = 'home';
var currentIndex = 0;
var previousScreen = 'home';
var previousIndex = 0;
var gridColumns = 3;

var filmesData = [];
var seriesData = [];
var currentSerie = '';
var currentSeriePath = '';

var currentVideoUrl = '';
var currentVideoTitle = '';

var API_BASE = 'http://192.168.0.38:3000';
var BASE_FILMES = 'C:/Users/ronal/Videos/MEUCINELOCAL-FILMES';
var BASE_SERIES = 'C:/Users/ronal/Videos/MEUCINELOCAL-SERIES';

function getScreenElements(screenId) {
    var screen = document.getElementById(screenId);
    var elements = [];
    
    if (screenId === 'home') {
        elements.push(screen.querySelector('#btn-filmes'));
        elements.push(screen.querySelector('#btn-series'));
    } else if (screenId === 'filmes') {
        var cardsFilmes = screen.querySelectorAll('.catalog-card');
        for (var j = 0; j < cardsFilmes.length; j++) {
            elements.push(cardsFilmes[j]);
        }
        var backBtnFilmes = screen.querySelector('#btn-voltar-filmes');
        if (backBtnFilmes) {
            elements.push(backBtnFilmes);
        }
    } else if (screenId === 'series') {
        var cardsSeries = screen.querySelectorAll('.catalog-card');
        for (var k = 0; k < cardsSeries.length; k++) {
            elements.push(cardsSeries[k]);
        }
        var backBtnSeries = screen.querySelector('#btn-voltar-series');
        if (backBtnSeries) {
            elements.push(backBtnSeries);
        }
    } else if (screenId === 'episodios') {
        var cardsEpisodios = screen.querySelectorAll('.catalog-card');
        for (var e = 0; e < cardsEpisodios.length; e++) {
            elements.push(cardsEpisodios[e]);
        }
        var backBtnEpisodios = screen.querySelector('#btn-voltar-episodios');
        if (backBtnEpisodios) {
            elements.push(backBtnEpisodios);
        }
    }
    
    return elements;
}

function updateClock() {
    var now = new Date();
    var hours = now.getHours().toString().padStart(2, '0');
    var minutes = now.getMinutes().toString().padStart(2, '0');
    var clockElement = document.getElementById('clock');
    if (clockElement) {
        clockElement.textContent = hours + ':' + minutes;
    }
}

function showScreen(screenId) {
    var screens = document.querySelectorAll('.screen');
    for (var m = 0; m < screens.length; m++) {
        screens[m].classList.remove('active');
    }
    
    var targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
    
    previousScreen = currentScreen;
    previousIndex = currentIndex;
    currentScreen = screenId;
    currentIndex = 0;
    
    updateFocus();
}

function updateFocus() {
    var elements = getScreenElements(currentScreen);
    
    for (var n = 0; n < elements.length; n++) {
        if (elements[n]) {
            elements[n].style.outline = 'none';
            elements[n].style.boxShadow = 'none';
        }
    }
    
    if (elements[currentIndex]) {
        elements[currentIndex].style.outline = '4px solid #FFFFFF';
        elements[currentIndex].style.boxShadow = '0 0 25px rgba(255, 255, 255, 0.5)';
        elements[currentIndex].focus();
    }
}

function handleNavigation(direction) {
    var elements = getScreenElements(currentScreen);
    var cols = gridColumns;
    
    if (currentScreen === 'home') {
        cols = 1;
    }
    
    switch(direction) {
        case 'up':
            currentIndex = currentIndex - cols;
            if (currentIndex < 0) {
                currentIndex = 0;
            }
            break;
            
        case 'down':
            currentIndex = currentIndex + cols;
            if (currentIndex >= elements.length) {
                currentIndex = elements.length - 1;
            }
            break;
            
        case 'left':
            if (currentScreen === 'home') {
                currentIndex = 0;
            } else {
                currentIndex = currentIndex - 1;
                if (currentIndex < 0) {
                    currentIndex = 0;
                }
            }
            break;
            
        case 'right':
            if (currentScreen === 'home') {
                currentIndex = 1;
            } else {
                currentIndex = currentIndex + 1;
                if (currentIndex >= elements.length) {
                    currentIndex = elements.length - 1;
                }
            }
            break;
    }
    
    updateFocus();
}

function handleOk() {
    var elements = getScreenElements(currentScreen);
    
    if (elements[currentIndex]) {
        if (elements[currentIndex].click) {
            elements[currentIndex].click();
        }
    }
}

function handleReturn() {
    console.log('handleReturn() - currentScreen: ' + currentScreen);
    
    if (currentScreen === 'player') {
        var video = document.getElementById('video-player');
        video.onerror = null;
        video.pause();
        video.src = '';
        showScreen(previousScreen);
        console.log('Voltando de player para: ' + previousScreen);
        return;
    }
    
    switch(currentScreen) {
        case 'filmes':
        case 'series':
            showScreen('home');
            break;
        case 'episodios':
            showScreen('series');
            loadSeries();
            break;
        default:
            showScreen('home');
    }
}

function playVideo(videoUrl, title) {
    console.log('Reproduzindo: ' + title);
    console.log('URL: ' + videoUrl);
    
    currentVideoUrl = videoUrl;
    currentVideoTitle = title;
    
    var video = document.getElementById('video-player');
    
    video.onerror = null;
    video.src = videoUrl;
    video.title = title;
    
    video.onloadeddata = function() {
        console.log('Video carregado: ' + title);
        video.play();
        video.focus();
    };
    
    video.onerror = function() {
        console.error('Erro ao carregar video');
        alert('Erro ao carregar vídeo: ' + title);
    };
    
    video.onended = function() {
        console.log('Video finalizado');
        showScreen(previousScreen);
    };
    
    showScreen('player');
    video.focus();
}

function createCatalogCard(item, type) {
    var card = document.createElement('div');
    card.className = 'catalog-card ';
    if (type === 'temporada') {
        card.className += 'season-card';
    } else if (type === 'episodio') {
        card.className += 'episode-card';
    }
    card.tabIndex = '0';
    
    if (item.videoUrl) {
        card.dataset.videoUrl = item.videoUrl;
    }
    if (item.folderPath) {
        card.dataset.folderPath = item.folderPath;
    }
    card.dataset.title = item.titulo;
    card.dataset.type = type;
    
    var imgDiv = document.createElement('div');
    imgDiv.className = 'card-image';
    imgDiv.style.backgroundImage = 'url(\'' + item.capa + '\')';
    card.appendChild(imgDiv);
    
    var overlay = document.createElement('div');
    overlay.className = 'card-overlay';
    
    var title = document.createElement('p');
    title.className = 'card-title';
    title.textContent = item.titulo;
    overlay.appendChild(title);
    
    if (item.subtitle) {
        var subtitle = document.createElement('p');
        subtitle.className = 'card-subtitle';
        subtitle.textContent = item.subtitle;
        overlay.appendChild(subtitle);
    }
    
    card.appendChild(overlay);
    
    return card;
}

function handleFilmeCardClick() {
    playVideo(this.dataset.videoUrl, this.dataset.title);
}

function handleSerieCardClick() {
    openSerie(this.dataset.title, this.dataset.folderPath);
}

function handleEpisodioCardClick() {
    playVideo(this.dataset.videoUrl, this.dataset.title);
}

function loadFilmes() {
    var grid = document.getElementById('grid-filmes');
    grid.innerHTML = '<p class="loading">Carregando filmes...</p>';
    
    fetch(API_BASE + '/api/filmes')
        .then(function(response) {
            if (!response.ok) {
                throw new Error('HTTP ' + response.status);
            }
            return response.json();
        })
        .then(function(data) {
            filmesData = data;
            grid.innerHTML = '';
            
            if (data.length === 0) {
                grid.innerHTML = '<p class="empty">Nenhum filme encontrado</p>';
                return;
            }
            
            for (var i = 0; i < data.length; i++) {
                var card = createCatalogCard(data[i], 'filme');
                card.addEventListener('click', handleFilmeCardClick);
                grid.appendChild(card);
            }
            
            console.log('Carregados ' + data.length + ' filmes');
            currentIndex = 0;
            updateFocus();
        })
        .catch(function(error) {
            console.error('Erro ao carregar filmes:', error);
            grid.innerHTML = '<p class="error">Erro: ' + error.message + '</p>';
        });
}

function loadSeries() {
    var grid = document.getElementById('grid-series');
    grid.innerHTML = '<p class="loading">Carregando séries...</p>';
    
    fetch(API_BASE + '/api/series')
        .then(function(response) {
            if (!response.ok) {
                throw new Error('HTTP ' + response.status);
            }
            return response.json();
        })
        .then(function(data) {
            seriesData = data;
            grid.innerHTML = '';
            
            if (data.length === 0) {
                grid.innerHTML = '<p class="empty">Nenhuma série encontrada</p>';
                return;
            }
            
            for (var i = 0; i < data.length; i++) {
                var card = createCatalogCard(data[i], 'serie');
                card.addEventListener('click', handleSerieCardClick);
                grid.appendChild(card);
            }
            
            console.log('Carregadas ' + data.length + ' séries');
            currentIndex = 0;
            updateFocus();
        })
        .catch(function(error) {
            console.error('Erro ao carregar séries:', error);
            grid.innerHTML = '<p class="error">Erro: ' + error.message + '</p>';
        });
}

function openSerie(serieName, folderPath) {
    currentSerie = serieName;
    currentSeriePath = folderPath;
    document.getElementById('episodios-titulo').textContent = serieName;
    showScreen('episodios');
    loadEpisodios(serieName, folderPath);
}





function loadEpisodios(serieName, folderPath) {
    var grid = document.getElementById('grid-episodios');
    grid.innerHTML = '<p class="loading">Carregando episódios...</p>';
    
    fetch(API_BASE + '/api/series/episodios?path=' + encodeURIComponent(folderPath))
        .then(function(response) {
            if (!response.ok) {
                throw new Error('HTTP ' + response.status);
            }
            return response.json();
        })
        .then(function(data) {
            grid.innerHTML = '';
            
            if (data.length === 0) {
                grid.innerHTML = '<p class="empty">Nenhum episódio encontrado</p>';
                return;
            }
            
            for (var i = 0; i < data.length; i++) {
                var card = createCatalogCard(data[i], 'episodio');
                card.addEventListener('click', handleEpisodioCardClick);
                grid.appendChild(card);
            }
            
            console.log('Carregados ' + data.length + ' episódios');
            currentIndex = 0;
            updateFocus();
        })
        .catch(function(error) {
            console.error('Erro ao carregar episódios:', error);
            grid.innerHTML = '<p class="error">Erro: ' + error.message + '</p>';
        });
}

function setupEventListeners() {
    document.addEventListener('keydown', function(e) {
        console.log('Key pressed: ' + e.keyCode);
        
        if (currentScreen === 'player') {
            if (e.keyCode === 10009) {
                handleReturn();
                e.preventDefault();
            }
            return;
        }
        
        switch(e.keyCode) {
            case 37:
                handleNavigation('left');
                e.preventDefault();
                break;
            case 38:
                handleNavigation('up');
                e.preventDefault();
                break;
            case 39:
                handleNavigation('right');
                e.preventDefault();
                break;
            case 40:
                handleNavigation('down');
                e.preventDefault();
                break;
            case 13:
                handleOk();
                e.preventDefault();
                break;
            case 10009:
                handleReturn();
                e.preventDefault();
                break;
        }
    });
    
    document.getElementById('btn-filmes').addEventListener('click', function() {
        showScreen('filmes');
        if (filmesData.length === 0) {
            loadFilmes();
        } else {
            currentIndex = 0;
            updateFocus();
        }
    });
    
    document.getElementById('btn-series').addEventListener('click', function() {
        showScreen('series');
        if (seriesData.length === 0) {
            loadSeries();
        } else {
            currentIndex = 0;
            updateFocus();
        }
    });
    
    document.getElementById('btn-voltar-filmes').addEventListener('click', function() {
        showScreen('home');
    });
    
    document.getElementById('btn-voltar-series').addEventListener('click', function() {
        showScreen('home');
    });
    
    document.getElementById('btn-voltar-episodios').addEventListener('click', function() {
        showScreen('series');
        loadSeries();
    });
    
    var video = document.getElementById('video-player');
    video.addEventListener('play', function() {
        console.log('Video esta reproduzindo');
    });
    
    video.addEventListener('pause', function() {
        console.log('Video pausado');
    });
    
    video.addEventListener('error', function(err) {
        console.error('Erro no video:', err);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('Meu Cine Local - DOM ready');
    console.log('API Base: ' + API_BASE);
    console.log('Base Filmes: ' + BASE_FILMES);
    console.log('Base Séries: ' + BASE_SERIES);
    setupEventListeners();
    updateClock();
    setInterval(updateClock, 1000);
    showScreen('home');
});

window.onload = function() {
    console.log('Meu Cine Local - App started');
    
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            console.log('App hidden');
        } else {
            console.log('App resumed');
        }
    });
};
