// Global state
let currentPath = [];
let currentArticles = [];
let isVeraPage = false;
let isSubmittingGift = false;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    loadVeraPage();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Search functionality
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }
    
    // Note: Gift button is handled by global click handler to avoid duplicates
}

// Handle search
function handleSearch() {
    const query = document.getElementById('searchInput').value.trim();
    if (query) {
        searchArticle(query);
    }
}

// Search for a Wikipedia article
async function searchArticle(title) {
    try {
        showLoading();
        
        // Check if it's Vera's page
        if (title.toLowerCase().includes('vera') || title.toLowerCase().includes('van de seyp')) {
            await loadVeraPage();
            return;
        }
        
        // Add to current path (always start with Vera if path is empty)
        if (currentPath.length === 0) {
            currentPath.push('Vera van de Seyp');
        }
        currentPath.push(title);
        currentArticles.push(title);
        
        // Fetch full Wikipedia article
        const response = await fetch(`/api/wikipedia-full/${encodeURIComponent(title)}`);
        
        if (!response.ok) {
            throw new Error('Article not found');
        }
        
        const data = await response.json();
        displayFullWikipediaArticle(data);
        
        // Show gift button (not on Vera's page)
        isVeraPage = false;
        document.getElementById('giftButtonContainer').style.display = 'block';
        
    } catch (error) {
        console.error('Error searching article:', error);
        displayError(`Article "${title}" not found. Try searching for a different topic.`);
    }
}

// Load Vera's page
async function loadVeraPage() {
    try {
        showLoading();
        
        const response = await fetch('/api/vera');
        if (!response.ok) {
            throw new Error('Failed to load Vera page');
        }
        
        const data = await response.json();
        displayVeraPage(data);
        
        // Hide gift button on Vera's page
        isVeraPage = true;
        document.getElementById('giftButtonContainer').style.display = 'none';
        
        // Reset path when visiting Vera's page
        currentPath = [];
        currentArticles = [];
        
    } catch (error) {
        console.error('Error loading Vera page:', error);
        displayError('Failed to load Vera page');
    }
}

// Display Vera's page
function displayVeraPage(data) {
    const content = document.getElementById('articleContent');
    const sidebar = document.getElementById('wikipediaSidebar');
    
    content.innerHTML = `
        <h1>${data.title}</h1>
        <div class="article-body">
            ${formatContent(data.content)}
        </div>
    `;
    
    // Show sidebar for Vera's page
    sidebar.style.display = 'block';
}

// Display full Wikipedia article
function displayFullWikipediaArticle(data) {
    const content = document.getElementById('articleContent');
    const sidebar = document.getElementById('wikipediaSidebar');
    
    // Hide sidebar for non-Vera pages
    sidebar.style.display = 'none';
    
    // Parse the HTML content to extract the main article content
    const parser = new DOMParser();
    const doc = parser.parseFromString(data.html, 'text/html');
    
    // Find the main content area (usually in a div with class 'mw-content-ltr' or similar)
    const mainContent = doc.querySelector('.mw-content-ltr') || doc.querySelector('#content') || doc.querySelector('main') || doc.body;
    
    // Clean up the content and make links functional
    let html = mainContent.innerHTML;
    
    // Process links to make them functional
    // Handle different Wikipedia link formats
    html = html.replace(/<a[^>]*href="[^"]*\/wiki\/([^"]*)"[^>]*>([^<]*)<\/a>/g, (match, wikiTitle, linkText) => {
        const decodedTitle = decodeURIComponent(wikiTitle.replace(/_/g, ' '));
        return `<a href="#" class="wikipedia-link" onclick="searchArticle('${decodedTitle}')">${linkText}</a>`;
    });
    
    // Handle relative links that start with ./
    html = html.replace(/<a[^>]*href="\.\/wiki\/([^"]*)"[^>]*>([^<]*)<\/a>/g, (match, wikiTitle, linkText) => {
        const decodedTitle = decodeURIComponent(wikiTitle.replace(/_/g, ' '));
        return `<a href="#" class="wikipedia-link" onclick="searchArticle('${decodedTitle}')">${linkText}</a>`;
    });
    
    // Handle links that might not have the full path
    html = html.replace(/<a[^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/g, (match, href, linkText) => {
        // Check if it's a Wikipedia internal link
        if (href.includes('wiki/') || href.startsWith('./') || (href.includes('_') && !href.startsWith('http')) || href.includes('Affective_computing')) {
            let wikiTitle;
            if (href.includes('wiki/')) {
                wikiTitle = href.split('wiki/')[1].split('#')[0].split('?')[0];
            } else {
                wikiTitle = href.replace(/^\.\//, '').split('#')[0].split('?')[0];
            }
            wikiTitle = wikiTitle.replace(/_/g, ' ');
            const decodedTitle = decodeURIComponent(wikiTitle);
            return `<a href="#" class="wikipedia-link" onclick="searchArticle('${decodedTitle}')">${linkText}</a>`;
        }
        return match; // Keep original link if it's not a Wikipedia link
    });
    
    // Remove Wikipedia-specific elements that don't work in our context
    html = html.replace(/<script[^>]*>.*?<\/script>/gi, '');
    html = html.replace(/<style[^>]*>.*?<\/style>/gi, '');
    html = html.replace(/class="[^"]*"/g, '');
    html = html.replace(/id="[^"]*"/g, '');
    
    // Final cleanup: remove any remaining href attributes that might cause navigation issues
    html = html.replace(/href="[^"]*"/g, 'href="#"');
    
    content.innerHTML = `
        <h1>${data.title}</h1>
        <div class="article-body">
            ${html}
        </div>
        <div class="article-footer">
            <p><em>This article is from Wikipedia, the free encyclopedia.</em></p>
        </div>
    `;
}

// Display Wikipedia article (legacy function for summary)
function displayWikipediaArticle(data) {
    const content = document.getElementById('articleContent');
    const sidebar = document.getElementById('wikipediaSidebar');
    
    // Hide sidebar for non-Vera pages
    sidebar.style.display = 'none';
    
    // Create Wikipedia-style content
    let html = `
        <h1>${data.title}</h1>
        <div class="article-body">
    `;
    
    if (data.extract) {
        // Split extract into paragraphs
        const paragraphs = data.extract.split('\n').filter(p => p.trim());
        paragraphs.forEach(paragraph => {
            html += `<p>${formatLinks(paragraph)}</p>`;
        });
    }
    
    if (data.thumbnail) {
        html += `<div class="infobox" style="float: right; margin: 0 0 1em 1em; padding: 1em; border: 1px solid #a2a9b1; background: #f8f9fa;">
            <img src="${data.thumbnail.source}" alt="${data.title}" style="max-width: 200px; height: auto;">
        </div>`;
    }
    
    html += `
        </div>
        <div class="article-footer">
            <p><em>This article is from Wikipedia, the free encyclopedia.</em></p>
        </div>
    `;
    
    content.innerHTML = html;
}

// Format content with proper Wikipedia styling
function formatContent(content) {
    // Convert markdown-like formatting to HTML
    let formatted = content
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/^(.*)$/gm, '<p>$1</p>');
    
    // Clean up empty paragraphs
    formatted = formatted.replace(/<p><\/p>/g, '');
    
    // Convert Wikipedia links
    formatted = formatted.replace(/\[([^\]]+)\]\(wikipedia:([^)]+)\)/g, '<a href="#" class="wikipedia-link" onclick="searchArticle(\'$2\')">$1</a>');
    
    return formatted;
}

// Format links in text
function formatLinks(text) {
    // Simple link formatting - in a real app, you'd parse Wikipedia markup
    return text.replace(/([A-Z][a-z]+ [A-Z][a-z]+)/g, '<a href="#" class="wikipedia-link" onclick="searchArticle(\'$1\')">$1</a>');
}

// Handle gift giving
async function handleGift() {
    // Prevent duplicate submissions
    if (isSubmittingGift) {
        return;
    }
    
    if (currentPath.length === 0) {
        alert('You need to explore some articles first before giving a gift!');
        return;
    }
    
    // Set flag to prevent duplicate submissions
    isSubmittingGift = true;
    
    // Disable gift button to prevent multiple clicks
    const giftButton = document.getElementById('giftButton');
    if (giftButton) {
        giftButton.disabled = true;
        giftButton.textContent = 'Sending gift...';
    }
    
    // Show dialog to get gift giver's name
    const giftGiver = prompt('Who is this gift from?\n\nPlease enter your name:');
    
    if (!giftGiver || giftGiver.trim() === '') {
        alert('Please enter your name to send the gift!');
        // Re-enable gift button
        if (giftButton) {
            giftButton.disabled = false;
            giftButton.textContent = '🎁 Give this to Vera as a gift';
        }
        isSubmittingGift = false;
        return;
    }
    
    try {
        const response = await fetch('/api/gift', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                path: currentPath,
                articles: currentArticles,
                giftGiver: giftGiver.trim()
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to send gift');
        }
        
        const result = await response.json();
        
        // Show success message
        showSuccessMessage(`🎁 Gift sent to Vera from ${giftGiver}! Your journey has been added to her collection.`);
        
        // Reset path
        currentPath = [];
        currentArticles = [];
        
    } catch (error) {
        console.error('Error sending gift:', error);
        alert('Failed to send gift. Please try again.');
    } finally {
        // Reset flag and re-enable button after completion
        isSubmittingGift = false;
        if (giftButton) {
            giftButton.disabled = false;
            giftButton.textContent = '🎁 Give this to Vera as a gift';
        }
    }
}


// Show loading state
function showLoading() {
    const content = document.getElementById('articleContent');
    content.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>Loading...</p>
        </div>
    `;
}

// Display error message
function displayError(message) {
    const content = document.getElementById('articleContent');
    content.innerHTML = `
        <div class="error-message">
            <h1>Error</h1>
            <p>${message}</p>
            <button onclick="loadVeraPage()" class="search-btn">Return to Vera's Page</button>
        </div>
    `;
}

// Show success message
function showSuccessMessage(message) {
    const existingMessage = document.querySelector('.success-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'success-message';
    messageDiv.textContent = message;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 3000);
}

// Update Vera's page with new gifts
async function updateVeraPage() {
    if (isVeraPage) {
        await loadVeraPage();
    }
}

// Auto-update every 30 seconds to show new gifts
setInterval(updateVeraPage, 30000);

// Global click handler to catch any remaining Wikipedia links and gift button
document.addEventListener('click', function(event) {
    // Handle gift button clicks
    if (event.target.id === 'giftButton') {
        event.preventDefault();
        event.stopPropagation();
        handleGift();
        return;
    }
    
    // Handle Wikipedia links
    if (event.target.tagName === 'A' && event.target.href) {
        const href = event.target.href;
        // Check if it's a Wikipedia link that wasn't processed
        if (href.includes('wiki/') || (href.includes('_') && !href.startsWith('http')) || href.includes('Affective_computing')) {
            event.preventDefault();
            let title;
            if (href.includes('wiki/')) {
                title = href.split('wiki/')[1].split('#')[0].split('?')[0];
            } else {
                title = href.split('/').pop().split('#')[0].split('?')[0];
            }
            title = title.replace(/_/g, ' ');
            searchArticle(decodeURIComponent(title));
        }
    }
});
