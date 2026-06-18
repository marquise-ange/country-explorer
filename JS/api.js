/**
 * API MODULE
 * Handles all communication with The Open Movie Database (OMDb) API
 * Demonstrates: fetch, async/await, response.ok, error handling, data transformation
 */

// ⚠️ IMPORTANT: Replace this with your free OMDb API key from https://www.omdbapi.com/apikey.aspx
const API_KEY = 'k_YOUR_API_KEY_HERE'; // Replace with your actual key
const BASE_URL = 'https://www.omdbapi.com';

/**
 * Search for movies by title
 * @param {string} title - Movie title to search
 * @returns {Promise<Array>} Array of movie objects
 * @throws {Error} If API request fails
 */
export async function searchMovies(title) {
    // Validate input
    if (!title || title.trim().length === 0) {
        throw new Error('Please enter a movie title');
    }

    try {
        const url = `${BASE_URL}/?apikey=${API_KEY}&s=${encodeURIComponent(title)}&type=movie`;
        
        // Fetch with timeout (5 seconds)
        const response = await Promise.race([
            fetch(url),
            new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Request timeout')), 5000)
            )
        ]);

        // Check if response is OK (200-299)
        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        // OMDb returns Response: "False" if no movies found
        if (data.Response === 'False') {
            return []; // Return empty array instead of throwing
        }

        if (!data.Search || !Array.isArray(data.Search)) {
            throw new Error('Invalid API response format');
        }

        // Transform raw API data into clean objects
        return data.Search.map(transformMovieData);

    } catch (error) {
        // Re-throw with more helpful message
        if (error.message === 'Request timeout') {
            throw new Error('Search took too long. Please try again.');
        }
        throw error;
    }
}

/**
 * Get detailed info about a specific movie
 * @param {string} imdbID - IMDb ID of the movie
 * @returns {Promise<Object>} Detailed movie object
 * @throws {Error} If API request fails
 */
export async function getMovieDetails(imdbID) {
    if (!imdbID) {
        throw new Error('Invalid movie ID');
    }

    try {
        const url = `${BASE_URL}/?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=full`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        if (data.Response === 'False') {
            throw new Error('Movie not found');
        }

        return transformMovieDetails(data);

    } catch (error) {
        throw error;
    }
}

/**
 * Get details for multiple movies in parallel (using Promise.all)
 * Demonstrates the power of Promise.all for concurrent requests
 * @param {Array<string>} imdbIDs - Array of IMDb IDs
 * @returns {Promise<Array>} Array of detailed movie objects
 */
export async function getMultipleMovieDetails(imdbIDs) {
    if (!Array.isArray(imdbIDs) || imdbIDs.length === 0) {
        return [];
    }

    try {
        // Create array of fetch promises - they run in PARALLEL, not sequentially
        const promises = imdbIDs.map(id => getMovieDetails(id));
        
        // Wait for ALL promises to settle (resolve or reject)
        const results = await Promise.allSettled(promises);

        // Filter out rejected promises and return only successful results
        return results
            .filter(result => result.status === 'fulfilled')
            .map(result => result.value);

    } catch (error) {
        throw error;
    }
}

/**
 * Transform raw API response into clean movie object
 * Demonstrates object destructuring and optional chaining
 * @private
 */
function transformMovieData(rawData) {
    const { imdbID, Title, Year, Poster, Type } = rawData;

    return {
        id: imdbID,
        title: Title || 'Unknown Title',
        year: Year || 'N/A',
        poster: Poster !== 'N/A' ? Poster : null,
        type: Type || 'movie',
        // Add default IMDb rating (will be updated when we fetch full details)
        rating: 'N/A'
    };
}

/**
 * Transform detailed API response into rich movie object
 * Demonstrates handling missing/invalid data gracefully
 * @private
 */
function transformMovieDetails(rawData) {
    const {
        imdbID,
        Title,
        Year,
        Poster,
        Plot,
        Runtime,
        Director,
        Writer,
        Actors,
        Genre,
        imdbRating,
        imdbVotes,
        Awards,
        Type,
        Released,
        Language,
        Production,
        Website,
        BoxOffice
    } = rawData;

    return {
        id: imdbID,
        title: Title || 'Unknown',
        year: Year || 'Unknown',
        released: Released || 'Unknown',
        poster: Poster !== 'N/A' ? Poster : null,
        plot: Plot !== 'N/A' ? Plot : 'No plot available',
        runtime: Runtime !== 'N/A' ? Runtime : 'Unknown',
        director: Director !== 'N/A' ? Director : 'Unknown',
        writer: Writer !== 'N/A' ? Writer : 'Unknown',
        actors: Actors !== 'N/A' ? Actors : 'Unknown',
        genre: Genre !== 'N/A' ? Genre : 'Unknown',
        rating: imdbRating !== 'N/A' ? imdbRating : 'N/A',
        votes: imdbVotes !== 'N/A' ? imdbVotes : '0',
        awards: Awards !== 'N/A' ? Awards : 'None',
        type: Type || 'movie',
        language: Language !== 'N/A' ? Language : 'Unknown',
        production: Production !== 'N/A' ? Production : 'Unknown',
        website: Website !== 'N/A' ? Website : null,
        boxOffice: BoxOffice !== 'N/A' ? BoxOffice : 'N/A'
    };
}