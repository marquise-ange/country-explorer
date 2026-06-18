/**
 * MAIN MODULE
 * Orchestrates the app: wires together API and render modules
 * Demonstrates: imports, event handling, state management, orchestration
 */

import { searchMovies, getMovieDetails } from './api.js';
import {
    renderMovieGrid,
    openDetailModal,
    closeDetailModal,
    showLoadingState,
    showErrorState,
    showEmptyState
} from './render.js';

// ===== STATE =====
let currentSearchQuery = '';
let currentMovies = [];

// ===== DOM ELEMENTS =====
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const detailModal = document.getElementById('detailModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const movieGrid = document.getElementById('movieGrid');

// ===== INITIALIZATION =====
function init() {
    // Attach event listeners
    setupEventListeners();
    
    console.log('🎬 Movie Search App Initialized');
    console.log('ℹ️  Remember to add your OMDb API key to js/api.js');
}

/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // Search form submission
    searchForm.addEventListener('submit', handleSearch);

    // Close modal button
    closeModalBtn.addEventListener('click', closeDetailModal);

    // Close modal when clicking outside (backdrop)
    detailModal.addEventListener('click', (e) => {
        // Only close if clicking on the modal itself, not the content
        if (e.target === detailModal) {
            closeDetailModal();
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && detailModal.open) {
            closeDetailModal();
        }
    });

    // Event delegation for movie card clicks
    movieGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.movie-card');
        if (card) {
            const movieId = card.dataset.movieId;
            openDetailModal(movieId);
        }
    });

    // Keyboard navigation for movie cards
    movieGrid.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.movie-card')) {
            e.preventDefault();
            const card = e.target.closest('.movie-card');
            openDetailModal(card.dataset.movieId);
        }
    });
}

/**
 * Handle search form submission
 * Demonstrates: async/await, error handling, state management
 */
async function handleSearch(e) {
    e.preventDefault();

    const query = searchInput.value.trim();

    if (!query) {
        showEmptyState('Please enter a movie title');
        return;
    }

    // Store query for potential retry
    currentSearchQuery = query;

    // Show loading state
    showLoadingState();

    try {
        // Fetch movies from API
        const movies = await searchMovies(query);
        currentMovies = movies;

        if (movies.length === 0) {
            showEmptyState(`No movies found for "${query}"`);
            return;
        }

        // Render results
        renderMovieGrid(movies);

    } catch (error) {
        // Show error state with retry
        showErrorState(
            `Failed to search movies: ${error.message}`,
            () => handleSearch(e) // Retry with same query
        );
        console.error('Search error:', error);
    }
}

/**
 * Retry the last search
 */
function retrySearch() {
    if (currentSearchQuery) {
        searchInput.value = currentSearchQuery;
        const event = new Event('submit');
        searchForm.dispatchEvent(event);
    }
}

// ===== START APP =====
document.addEventListener('DOMContentLoaded', init);