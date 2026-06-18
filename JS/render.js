/**
 * RENDER MODULE
 * Handles all DOM updates and UI rendering
 * Demonstrates: DOM manipulation, dynamic element creation, innerHTML, event listeners
 */

/**
 * Render movie cards in the grid
 * @param {Array<Object>} movies - Array of movie objects
 */
export function renderMovieGrid(movies) {
    const grid = document.getElementById('movieGrid');
    
    // Clear previous content
    grid.innerHTML = '';

    // If no movies, show empty state instead
    if (!movies || movies.length === 0) {
        showEmptyState('No movies found');
        return;
    }

    // Hide empty state
    hideState('emptyState');

    // Create and add movie cards
    movies.forEach(movie => {
        const card = createMovieCard(movie);
        grid.appendChild(card);
    });
}

/**
 * Create a single movie card element
 * Demonstrates: DOM creation, object destructuring, conditional rendering
 * @private
 */
function createMovieCard(movie) {
    const { id, title, year, poster, rating } = movie;

    // Create card container
    const card = document.createElement('article');
    card.className = 'movie-card';
    card.role = 'button';
    card.tabIndex = 0; // Make clickable with keyboard
    card.dataset.movieId = id;
    card.setAttribute('aria-label', `${title} (${year})`);

    // Create poster image
    const posterImg = document.createElement('img');
    posterImg.className = 'movie-poster';
    posterImg.alt = `${title} poster`;
    
    if (poster) {
        posterImg.src = poster;
        posterImg.onerror = () => {
            // If image fails to load, show placeholder
            posterImg.src = '';
            posterImg.textContent = '🎬';
        };
    } else {
        posterImg.textContent = '🎬';
        posterImg.className = 'movie-poster placeholder';
    }

    // Create info section
    const info = document.createElement('div');
    info.className = 'movie-info';

    const titleEl = document.createElement('h2');
    titleEl.className = 'movie-title';
    titleEl.textContent = title;

    const yearEl = document.createElement('p');
    yearEl.className = 'movie-year';
    yearEl.textContent = year;

    const ratingEl = document.createElement('span');
    ratingEl.className = 'movie-rating';
    ratingEl.textContent = rating !== 'N/A' ? `⭐ ${rating}` : 'Not Rated';

    // Assemble card
    info.appendChild(titleEl);
    info.appendChild(yearEl);
    info.appendChild(ratingEl);

    card.appendChild(posterImg);
    card.appendChild(info);

    // Add click and keyboard handling
    card.addEventListener('click', () => openDetailModal(id));
    card.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openDetailModal(id);
        }
    });

    return card;
}

/**
 * Show movie details in modal
 * Demonstrates: DOM manipulation, template literals, async data loading
 * @param {string} movieId - IMDb ID of movie to display
 */
export async function openDetailModal(movieId) {
    const modal = document.getElementById('detailModal');
    const detailContent = document.getElementById('detailContent');

    // Clear previous content
    detailContent.innerHTML = '';

    // Show loading state in modal
    const loading = document.createElement('div');
    loading.className = 'spinner';
    loading.style.margin = '20px auto';
    detailContent.appendChild(loading);

    try {
        // Import here to avoid circular dependency
        const { getMovieDetails } = await import('./api.js');
        
        const movie = await getMovieDetails(movieId);
        renderDetailContent(movie);
        
    } catch (error) {
        showDetailError(error.message);
    }

    // Show modal
    modal.showModal();
}

/**
 * Render detailed movie information
 * @private
 */
function renderDetailContent(movie) {
    const detailContent = document.getElementById('detailContent');
    detailContent.innerHTML = '';

    const {
        title,
        year,
        released,
        poster,
        plot,
        runtime,
        director,
        writer,
        actors,
        genre,
        rating,
        votes,
        awards,
        boxOffice
    } = movie;

    // Create detail content HTML
    const content = document.createElement('div');
    content.innerHTML = `
        <div class="detail-header">
            <div>
                ${poster ? `
                    <img src="${poster}" alt="${title} poster" class="detail-poster">
                ` : `
                    <div class="detail-poster placeholder">🎬</div>
                `}
            </div>
            <div class="detail-title-section">
                <h2>${title}</h2>
                <div class="detail-meta">
                    <span class="meta-item">📅 ${year}</span>
                    <span class="meta-item">⏱️ ${runtime}</span>
                    <span class="meta-item">🏷️ ${genre}</span>
                </div>
                <span class="detail-rating">
                    ⭐ ${rating}/10 (${votes} votes)
                </span>
            </div>
        </div>

        <div class="detail-section">
            <h3>Plot</h3>
            <p class="plot">${plot}</p>
        </div>

        <div class="detail-section">
            <h3>Details</h3>
            <div class="detail-list">
                <p><strong>Released:</strong> ${released}</p>
                <p><strong>Director:</strong> ${director}</p>
                <p><strong>Writer:</strong> ${writer}</p>
                <p><strong>Actors:</strong> ${actors}</p>
                <p><strong>Language:</strong> ${movie.language}</p>
            </div>
        </div>

        ${awards ? `
            <div class="detail-section">
                <h3>Awards</h3>
                <p>${awards}</p>
            </div>
        ` : ''}

        ${boxOffice && boxOffice !== 'N/A' ? `
            <div class="detail-section">
                <h3>Box Office</h3>
                <p>${boxOffice}</p>
            </div>
        ` : ''}
    `;

    detailContent.appendChild(content);
}

/**
 * Show error in detail modal
 * @private
 */
function showDetailError(message) {
    const detailContent = document.getElementById('detailContent');
    detailContent.innerHTML = `
        <div class="state-message error-state">
            <p>Error loading details: ${message}</p>
        </div>
    `;
}

/**
 * Close the detail modal
 */
export function closeDetailModal() {
    const modal = document.getElementById('detailModal');
    modal.close();
}

/**
 * Show loading state
 */
export function showLoadingState() {
    hideAllStates();
    document.getElementById('loadingState').classList.remove('hidden');
    document.getElementById('movieGrid').innerHTML = '';
}

/**
 * Show error state with message
 * @param {string} message - Error message to display
 * @param {Function} retryCallback - Function to call when retry is clicked
 */
export function showErrorState(message, retryCallback) {
    hideAllStates();
    const errorState = document.getElementById('errorState');
    const errorMessage = document.getElementById('errorMessage');
    const retryBtn = document.getElementById('retryBtn');

    errorMessage.textContent = message;
    
    // Remove old listeners and add new one
    const newRetryBtn = retryBtn.cloneNode(true);
    retryBtn.parentNode.replaceChild(newRetryBtn, retryBtn);
    newRetryBtn.addEventListener('click', retryCallback);

    errorState.classList.remove('hidden');
    document.getElementById('movieGrid').innerHTML = '';
}

/**
 * Show empty state
 * @param {string} message - Message to display
 */
export function showEmptyState(message) {
    hideAllStates();
    const emptyState = document.getElementById('emptyState');
    const emptyMessage = document.getElementById('emptyMessage');
    
    emptyMessage.textContent = message || 'No results found';
    emptyState.classList.remove('hidden');
}

/**
 * Hide all state messages
 * @private
 */
function hideAllStates() {
    hideState('loadingState');
    hideState('errorState');
    hideState('emptyState');
}

/**
 * Hide a specific state
 * @private
 */
function hideState(stateId) {
    document.getElementById(stateId).classList.add('hidden');
}