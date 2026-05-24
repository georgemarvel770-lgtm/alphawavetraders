// JokeAPI endpoint
const JOKE_API = 'https://v2.jokeapi.dev/joke/';

// DOM Elements
const getJokeBtn = document.getElementById('getJokeBtn');
const shareBtn = document.getElementById('shareBtn');
const jokeText = document.getElementById('joke');
const categorySelect = document.getElementById('category');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error');

let currentJoke = '';

// Event Listeners
getJokeBtn.addEventListener('click', fetchJoke);
shareBtn.addEventListener('click', shareJoke);

/**
 * Fetch a random joke from the API
 */
async function fetchJoke() {
    // Show loading state
    showLoading(true);
    hideError();

    try {
        const category = categorySelect.value;
        
        // Build API URL based on selected category
        let apiUrl;
        if (category === 'any') {
            apiUrl = `${JOKE_API}Any`;
        } else if (category === 'programming') {
            apiUrl = `${JOKE_API}Programming`;
        } else if (category === 'knock-knock') {
            apiUrl = `${JOKE_API}Knock-Knock`;
        } else if (category === 'dark') {
            apiUrl = `${JOKE_API}Dark`;
        } else {
            apiUrl = `${JOKE_API}General`;
        }

        // Add query parameters to filter results
        apiUrl += '?type=single';

        // Fetch the joke
        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Handle error responses from API
        if (data.error) {
            throw new Error('No jokes found for this category');
        }

        // Format and display the joke
        formatAndDisplayJoke(data);

    } catch (error) {
        console.error('Error fetching joke:', error);
        showError(`Oops! ${error.message}. Please try again.`);
    } finally {
        showLoading(false);
    }
}

/**
 * Format and display the joke
 */
function formatAndDisplayJoke(data) {
    if (data.type === 'single') {
        currentJoke = data.joke;
    } else if (data.type === 'twopart') {
        currentJoke = `${data.setup}\n\n${data.delivery}`;
    }

    // Display the joke with fade effect
    jokeText.style.opacity = '0';
    setTimeout(() => {
        jokeText.textContent = currentJoke;
        jokeText.style.opacity = '1';
    }, 200);
}

/**
 * Share the current joke
 */
function shareJoke() {
    if (!currentJoke) {
        showError('Please get a joke first!');
        return;
    }

    // Check if Web Share API is available
    if (navigator.share) {
        navigator.share({
            title: 'Check out this joke!',
            text: currentJoke,
        }).catch((error) => {
            if (error.name !== 'AbortError') {
                console.error('Error sharing:', error);
            }
        });
    } else {
        // Fallback: Copy to clipboard
        navigator.clipboard.writeText(currentJoke).then(() => {
            showError('Joke copied to clipboard!');
            setTimeout(hideError, 2000);
        }).catch((error) => {
            console.error('Error copying to clipboard:', error);
            showError('Could not copy joke. Please try again.');
        });
    }
}

/**
 * Show/hide loading spinner
 */
function showLoading(show) {
    loadingDiv.style.display = show ? 'flex' : 'none';
    getJokeBtn.disabled = show;
    shareBtn.disabled = show;
}

/**
 * Show error message
 */
function showError(message) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

/**
 * Hide error message
 */
function hideError() {
    errorDiv.style.display = 'none';
}

// Add smooth transition to joke text
jokeText.style.transition = 'opacity 0.3s ease';

// Fetch a joke when the page loads
window.addEventListener('load', () => {
    fetchJoke();
});
