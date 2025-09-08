import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname));

// API Routes

// AI Suggestions endpoint
app.post('/api/ai/suggestions', async (req, res) => {
  try {
    const { prompt, model, gameContext } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenRouter API key not configured' });
    }

    // Build system prompt with game context
    const systemPrompt = `You are an expert Terraforming Mars game analyst. Analyze the game state and user observations to suggest specific moves that likely occurred.

${gameContext ? `Current game state:
- Generation: ${gameContext.generation || 'Unknown'}
- Players: ${gameContext.players?.map(p => `${p.name} (${p.corporation || 'No corp'})`).join(', ') || 'Unknown'}
- Map: ${gameContext.map || 'Unknown'}
- Temperature: ${gameContext.globalParameters?.temperature || 'Unknown'}°C
- Oxygen: ${gameContext.globalParameters?.oxygen || 'Unknown'}%
- Oceans: ${gameContext.globalParameters?.oceans || 'Unknown'}

Recent moves: ${JSON.stringify(gameContext.recentMoves || [], null, 2)}` : ''}

Based on the user's observations, suggest 2-4 specific moves with:
1. Player who made the move (use exact player names from context)
2. Type of move (card_played, cards_played, standard_project, milestone, award, tile_placed, etc.)
3. Specific details (card name, resource changes, tile locations, etc.)
4. Confidence level (high/medium/low)
5. Brief reasoning

Format response as a JSON array of move objects with this structure:
[
  {
    "player": "Player Name",
    "type": "card_played",
    "details": "Breathing Filters - gained 2 plants",
    "confidence": "high",
    "reasoning": "Plant gain matches green card theme"
  }
]`;

    // Make request to OpenRouter
    const response = await fetch(process.env.OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:8080',
        'X-Title': 'TM Game Tracker'
      },
      body: JSON.stringify({
        model: model || 'openai/gpt-5',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1500
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter API Error:', response.status, errorText);
      return res.status(response.status).json({ 
        error: `OpenRouter API Error: ${response.status} ${response.statusText}`,
        details: errorText
      });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(500).json({ error: 'No response from AI model' });
    }

    // Try to parse JSON response
    let suggestions;
    try {
      suggestions = JSON.parse(content);
    } catch (e) {
      // If JSON parsing fails, try to extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          suggestions = JSON.parse(jsonMatch[0]);
        } catch (e2) {
          return res.status(500).json({ 
            error: 'Could not parse AI response as JSON',
            rawResponse: content
          });
        }
      } else {
        return res.status(500).json({ 
          error: 'AI response is not in expected JSON format',
          rawResponse: content
        });
      }
    }

    // Validate response structure
    if (!Array.isArray(suggestions)) {
      return res.status(500).json({ 
        error: 'AI response is not an array',
        rawResponse: content
      });
    }

    res.json({ suggestions, usage: data.usage });

  } catch (error) {
    console.error('AI Suggestions Error:', error);
    res.status(500).json({ 
      error: 'Internal server error', 
      message: error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development'
  });
});

// Serve static files for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 TM Game Tracker server running on http://localhost:${PORT}`);
  console.log(`📁 Serving static files from: ${__dirname}`);
  console.log(`🔑 OpenRouter API key configured: ${process.env.OPENROUTER_API_KEY ? 'Yes' : 'No'}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;