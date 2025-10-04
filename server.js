const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Wikipedia API base URL
const WIKIPEDIA_API_BASE = 'https://en.wikipedia.org/api/rest_v1';

// In-memory storage for gifts (in production, use a database)
let gifts = [];

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Helper function to get Wikipedia page summary
async function getWikipediaPage(title) {
    try {
        const response = await axios.get(`${WIKIPEDIA_API_BASE}/page/summary/${encodeURIComponent(title)}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching Wikipedia page for ${title}:`, error.message);
        return null;
    }
}

// Helper function to get full Wikipedia page content
async function getFullWikipediaPage(title) {
    try {
        // Get the full HTML content
        const htmlResponse = await axios.get(`${WIKIPEDIA_API_BASE}/page/html/${encodeURIComponent(title)}`);
        
        // Also get the summary for metadata
        const summaryResponse = await axios.get(`${WIKIPEDIA_API_BASE}/page/summary/${encodeURIComponent(title)}`);
        
        return {
            title: summaryResponse.data.title,
            extract: summaryResponse.data.extract,
            thumbnail: summaryResponse.data.thumbnail,
            html: htmlResponse.data
        };
    } catch (error) {
        console.error(`Error fetching full Wikipedia page for ${title}:`, error.message);
        return null;
    }
}

// Helper function to get full Wikipedia content
async function getFullWikipediaContent(title) {
    try {
        const response = await axios.get(`${WIKIPEDIA_API_BASE}/page/html/${encodeURIComponent(title)}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching full content for ${title}:`, error.message);
        return null;
    }
}

// Hardcoded Vera's Wikipedia page content
function getVeraContent() {
    const giftsList = gifts.length > 0 
        ? gifts.map((gift, index) => `${index + 1}. **${gift.path.join(' → ')}** - Given by **${gift.giftGiver}**`).join('\n\n')
        : '*No gifts received yet. Be the first to explore Wikipedia and give Vera a gift!*';

    return {
        title: "Vera van de Seyp",
        content: `

**Vera van de Seyp** is a computational designer and educator from the [Netherlands](wikipedia:Netherlands). Her work explores [generative design](wikipedia:Generative design) tools, [computational typography](wikipedia:Typography), and using [artificial intelligence](wikipedia:Artificial intelligence) for design. She has collaborated with clients like [WIRED](wikipedia:Wired_(magazine)), [Serpentine Galleries](wikipedia:Serpentine Galleries) London, and [Google Arts and Culture](wikipedia:Google Arts & Culture).

## Early Life and Education

Vera's journey in computational design began with a natural curiosity about the intersection of technology and creativity. She completed a Research Assistantship with the Future Sketches group at [MIT Media Lab](wikipedia:MIT Media Lab), where she developed her expertise in generative design and computational thinking.

## Career and Work

Vera is known for her innovative approach to design education and her ability to inspire creatives to make (and code) their own design tools. She teaches and gives workshops and lectures that bridge the gap between traditional design and computational methods.

### Notable Projects

Her projects include, but are not limited to:
- Playful websites and interactive experiences
- Generative language installations
- Perpetually morphing typefaces
- Typographic tools for designers
- Creative coding festivals
- A blank map project
- Textiles made with a hacked knitting machine

## Professional Affiliations

Vera van de Seyp is a member of [Alliance Graphique Internationale](wikipedia:Alliance Graphique Internationale) (AGI), an elite organization of graphic designers.

## Gifts Received

This section contains the gifts that people have given to Vera by exploring Wikipedia articles and sharing their journey with her:

${giftsList}

*Gifts are added automatically when people explore Wikipedia articles and choose to give their journey to Vera.*

## Legacy and Impact

Vera's work in computational design and education has inspired countless designers to explore the intersection of code and creativity. Her ability to make complex computational concepts accessible through teaching and workshops has had a lasting impact on the design community.`
    };
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

app.get('/api/vera', (req, res) => {
    try {
        const veraContent = getVeraContent();
        res.json(veraContent);
    } catch (error) {
        console.error('Error getting Vera page:', error);
        res.status(500).json({ error: 'Failed to get Vera page' });
    }
});

app.get('/api/wikipedia/:title', async (req, res) => {
    try {
        const title = req.params.title;
        const pageData = await getWikipediaPage(title);
        
        if (!pageData) {
            return res.status(404).json({ error: 'Wikipedia page not found' });
        }

        res.json(pageData);
    } catch (error) {
        console.error('Error fetching Wikipedia page:', error);
        res.status(500).json({ error: 'Failed to fetch Wikipedia page' });
    }
});

app.get('/api/wikipedia-full/:title', async (req, res) => {
    try {
        const title = req.params.title;
        const pageData = await getFullWikipediaPage(title);
        
        if (!pageData) {
            return res.status(404).json({ error: 'Wikipedia page not found' });
        }

        res.json(pageData);
    } catch (error) {
        console.error('Error fetching full Wikipedia page:', error);
        res.status(500).json({ error: 'Failed to fetch full Wikipedia page' });
    }
});

app.post('/api/gift', (req, res) => {
    try {
        const { path, articles, giftGiver } = req.body;
        
        if (!path || !articles) {
            return res.status(400).json({ error: 'Path and articles are required' });
        }

        const gift = {
            id: Date.now(),
            path: path,
            articles: articles,
            giftGiver: giftGiver || 'Anonymous',
            timestamp: new Date().toISOString()
        };

        gifts.push(gift);
        
        res.json({ success: true, gift: gift });
    } catch (error) {
        console.error('Error adding gift:', error);
        res.status(500).json({ error: 'Failed to add gift' });
    }
});

app.get('/api/gifts', (req, res) => {
    res.json(gifts);
});

// Clear all gifts
app.delete('/api/gifts', (req, res) => {
    try {
        gifts.length = 0; // Clear the array
        res.json({ success: true, message: 'All gifts cleared' });
    } catch (error) {
        console.error('Error clearing gifts:', error);
        res.status(500).json({ error: 'Failed to clear gifts' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Vera\'s Wikipedia page is ready!');
});
