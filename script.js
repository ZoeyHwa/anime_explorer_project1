// DOM Elements
const resultsContainer = document.getElementById('results-container');
const searchInput = document.getElementById('search-input');
const genreNav = document.getElementById('genre-nav');
const resultsTitle = document.getElementById('results-title');
const modal = document.getElementById('details-modal');
const modalBody = document.getElementById('modal-body');
const closeModalBtn = modal.querySelector('.close-btn');

const apiBaseUrl = 'https://api.jikan.moe/v4';

// State variables for infinite scroll
let currentPage = 1;
let isFetching = false;
let currentEndpoint = '';

/**
 * Fetches data from the Jikan API for a specific page.
 */
async function fetchData(endpoint, page = 1) {
    isFetching = true;
    try {
        const url = `${apiBaseUrl}/${endpoint}&page=${page}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("API Error:", error);
    } finally {
        isFetching = false;
    }
}

/**
 * Displays anime cards, now with a click listener to open the modal.
 */
function displayAnime(animeList, isNewQuery = false) {
    if (isNewQuery) {
        resultsContainer.innerHTML = '';
    }
    if (!animeList || animeList.length === 0) {
        if (isNewQuery) resultsContainer.innerHTML = `<p>No anime found.</p>`;
        return;
    }

    animeList.forEach((anime, index) => {
        const card = document.createElement('div');
        card.classList.add('anime-card');
        card.style.animationDelay = `${index * 50}ms`;
        
        card.innerHTML = `
            <img src="${anime.images.jpg.large_image_url}" alt="${anime.title}">
            <div class="score">${anime.score || 'N/A'}</div>
            <div class="title">${anime.title}</div>
        `;
        
        // Add event listener to open modal with this anime's data
        card.addEventListener('click', () => openModal(anime));
        
        resultsContainer.appendChild(card);
    });
}

/**
 * Handles a new query, resetting state and fetching the first page.
 */
async function handleNewQuery(endpoint, title) {
    currentPage = 1;
    currentEndpoint = endpoint;
    resultsTitle.textContent = title;
    resultsContainer.innerHTML = '<div class="loader"></div>';
    
    const response = await fetchData(currentEndpoint, currentPage);
    if (response) {
        displayAnime(response.data, true);
    }
}

/**
 * Loads the next page of results for infinite scrolling.
 */
async function loadMoreResults() {
    currentPage++;
    const response = await fetchData(currentEndpoint, currentPage);
    if (response && response.data && response.data.length > 0) {
        displayAnime(response.data, false);
    }
}

// Fetch Functions
function fetchTopAnime() { handleNewQuery('top/anime?', 'Top Anime Series'); }
function searchAnime(query) {
    if (!query) { fetchTopAnime(); return; }
    handleNewQuery(`anime?q=${query}&order_by=popularity`, `Results for "${query}"`);
}
function fetchByGenre(genreId, genreName) { handleNewQuery(`anime?genres=${genreId}&order_by=popularity`, `${genreName} Anime`); }

/**
 * Fetches all anime genres and creates the filter buttons.
 */
async function fetchGenres() {
    const response = await fetchData('genres/anime?');
    if (!response || !response.data) return;

    const allButton = document.createElement('button');
    allButton.classList.add('genre-btn', 'selected');
    allButton.textContent = 'All';
    allButton.addEventListener('click', () => {
        document.querySelectorAll('.genre-btn').forEach(btn => btn.classList.remove('selected'));
        allButton.classList.add('selected');
        searchInput.value = '';
        fetchTopAnime();
    });
    genreNav.appendChild(allButton);

    response.data.slice(0, 10).forEach(genre => {
        const button = document.createElement('button');
        button.classList.add('genre-btn');
        button.textContent = genre.name;
        button.addEventListener('click', () => {
            document.querySelectorAll('.genre-btn').forEach(btn => btn.classList.remove('selected'));
            button.classList.add('selected');
            searchInput.value = '';
            fetchByGenre(genre.mal_id, genre.name);
        });
        genreNav.appendChild(button);
    });
}

/**
 * Opens and populates the details modal.
 */
function openModal(anime) {
    modalBody.innerHTML = `
        <img src="${anime.images.jpg.large_image_url}" alt="${anime.title}">
        <div>
            <h2>${anime.title} (${anime.year || 'N/A'})</h2>
            <p><strong>Score:</strong> ${anime.score} | <strong>Episodes:</strong> ${anime.episodes || 'N/A'}</p>
            <p><strong>Synopsis:</strong></p>
            <p>${anime.synopsis || 'No synopsis available.'}</p>
        </div>
    `;
    modal.classList.add('active');
}

/**
 * Closes the details modal.
 */
function closeModal() {
    modal.classList.remove('active');
}

// Event Listeners
window.addEventListener('scroll', () => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500 && !isFetching) {
        loadMoreResults();
    }
});

let debounceTimeout;
searchInput.addEventListener('input', event => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
        document.querySelectorAll('.genre-btn').forEach(btn => btn.classList.remove('selected'));
        searchAnime(event.target.value.trim());
    }, 500);
});

closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', event => {
    if (event.target === modal) closeModal(); // Close if overlay is clicked
});

// Initial Page Load
fetchGenres();
fetchTopAnime();