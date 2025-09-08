// Game Tracker JavaScript Module

// Game state object
let gameState = {
  id: null,
  name: "",
  created: null,
  lastModified: null,
  currentGeneration: 1,
  maxGeneration: 1,
  
  // Game setup
  players: [],
  map: "Tharsis",
  expansions: [],
  
  // Global parameters by generation
  globalParameters: {
    temperature: [{generation: 1, value: -30, certainty: "exact"}],
    oxygen: [{generation: 1, value: 0, certainty: "exact"}],
    oceans: [{generation: 1, value: 0, certainty: "exact"}]
  },
  
  // All moves in the game
  moves: [],
  
  // Current player resources (calculated from moves)
  playerResources: {},
  
  // Board state by generation
  boardState: {
    1: { tiles: {}, generation: 1 }
  }
};

// Current UI state
let currentPlayer = 0;
let setupMode = true;
let selectedHex = null;
let boardData = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
  initializeEventListeners();
  loadAPIKey();
  showGameSetup();
});

function initializeEventListeners() {
  // Header controls
  document.getElementById('new-game').addEventListener('click', startNewGame);
  document.getElementById('save-game').addEventListener('click', saveGame);
  document.getElementById('load-game').addEventListener('click', loadGame);
  document.getElementById('export-json').addEventListener('click', exportGame);
  
  // Setup controls
  document.getElementById('player-count').addEventListener('change', updatePlayerSetup);
  document.getElementById('start-game').addEventListener('click', startGameTracking);
  
  // Game tracking controls
  document.getElementById('prev-gen').addEventListener('click', () => changeGeneration(-1));
  document.getElementById('next-gen').addEventListener('click', () => changeGeneration(1));
  document.getElementById('add-move').addEventListener('click', addMove);
  
  // Global parameter changes
  document.getElementById('temperature').addEventListener('change', updateGlobalParameter);
  document.getElementById('oxygen').addEventListener('change', updateGlobalParameter);
  document.getElementById('oceans').addEventListener('change', updateGlobalParameter);
  
  // Board controls
  document.getElementById('place-tile-btn').addEventListener('click', toggleTilePlacement);
  document.getElementById('ai-suggest-btn').addEventListener('click', suggestBoardMoves);
  
  // AI controls
  document.getElementById('get-ai-suggestions').addEventListener('click', getAISuggestions);
  document.getElementById('openrouter-key').addEventListener('change', saveAPIKey);
  document.getElementById('openrouter-key').addEventListener('blur', saveAPIKey);
  
  // Move type changes
  document.getElementById('move-type').addEventListener('change', updateMoveForm);
  document.getElementById('gen-min').addEventListener('input', syncGenerationRange);
  document.getElementById('gen-max').addEventListener('input', syncGenerationRange);
}

function startNewGame() {
  gameState = {
    id: generateId(),
    name: "",
    created: Date.now(),
    lastModified: Date.now(),
    currentGeneration: 1,
    maxGeneration: 1,
    players: [],
    map: "Tharsis",
    expansions: [],
    globalParameters: {
      temperature: [{generation: 1, value: -30, certainty: "exact"}],
      oxygen: [{generation: 1, value: 0, certainty: "exact"}],
      oceans: [{generation: 1, value: 0, certainty: "exact"}]
    },
    moves: [],
    playerResources: {},
    boardState: {
      1: { tiles: {}, generation: 1 }
    }
  };
  
  setupMode = true;
  currentPlayer = 0;
  showGameSetup();
}

function showGameSetup() {
  document.getElementById('game-setup').style.display = 'block';
  document.getElementById('game-tracking').style.display = 'none';
  
  // Reset form values
  document.getElementById('game-name').value = gameState.name || `Mars Game ${new Date().toISOString().split('T')[0]}`;
  document.getElementById('player-count').value = gameState.players.length || 2;
  document.getElementById('map-select').value = gameState.map || "Tharsis";
  
  updatePlayerSetup();
}

function updatePlayerSetup() {
  const playerCount = parseInt(document.getElementById('player-count').value);
  const container = document.getElementById('player-setup');
  
  container.innerHTML = '<h4>Players:</h4>';
  
  // Ensure we have the right number of players in gameState
  while (gameState.players.length < playerCount) {
    gameState.players.push({
      id: gameState.players.length + 1,
      name: `Player ${gameState.players.length + 1}`,
      corporation: "",
      color: getPlayerColor(gameState.players.length)
    });
  }
  
  if (gameState.players.length > playerCount) {
    gameState.players = gameState.players.slice(0, playerCount);
  }
  
  // Create player setup rows
  gameState.players.forEach((player, index) => {
    const row = document.createElement('div');
    row.className = 'player-row';
    row.innerHTML = `
      <label>Player ${index + 1}:</label>
      <input type="text" placeholder="Name" value="${player.name}" 
             onchange="updatePlayer(${index}, 'name', this.value)">
      <input type="text" placeholder="Corporation" value="${player.corporation}"
             onchange="updatePlayer(${index}, 'corporation', this.value)">
      <select onchange="updatePlayer(${index}, 'color', this.value)">
        <option value="red" ${player.color === 'red' ? 'selected' : ''}>Red</option>
        <option value="blue" ${player.color === 'blue' ? 'selected' : ''}>Blue</option>
        <option value="green" ${player.color === 'green' ? 'selected' : ''}>Green</option>
        <option value="yellow" ${player.color === 'yellow' ? 'selected' : ''}>Yellow</option>
        <option value="black" ${player.color === 'black' ? 'selected' : ''}>Black</option>
      </select>
    `;
    container.appendChild(row);
  });
}

function updatePlayer(index, field, value) {
  if (gameState.players[index]) {
    gameState.players[index][field] = value;
    gameState.lastModified = Date.now();
  }
}

function getPlayerColor(index) {
  const colors = ['red', 'blue', 'green', 'yellow', 'black'];
  return colors[index % colors.length];
}

function startGameTracking() {
  // Validate setup
  if (!document.getElementById('game-name').value.trim()) {
    alert('Please enter a game name');
    return;
  }
  
  // Update gameState with setup values
  gameState.name = document.getElementById('game-name').value.trim();
  gameState.map = document.getElementById('map-select').value;
  
  // Validate players
  const hasEmptyNames = gameState.players.some(p => !p.name.trim());
  if (hasEmptyNames) {
    alert('Please fill in all player names');
    return;
  }
  
  // Initialize player resources
  gameState.players.forEach(player => {
    gameState.playerResources[player.id] = {
      generation: 1,
      mc: 0,
      steel: 0,
      titanium: 0,
      plants: 0,
      energy: 0,
      heat: 0,
      mc_production: 1,
      steel_production: 0,
      titanium_production: 0,
      plants_production: 0,
      energy_production: 1,
      heat_production: 1
    };
  });
  
  setupMode = false;
  showGameTracking();
}

function showGameTracking() {
  document.getElementById('game-setup').style.display = 'none';
  document.getElementById('game-tracking').style.display = 'block';
  
  updateGenerationTimeline();
  updateGlobalParametersDisplay();
  updatePlayerTabs();
  updatePlayerResourceDisplay();
  updateMovePlayerOptions();
  updateMoveHistory();
  initializeBoard();
  updateBoardDisplay();
  
  // Set initial move generation to current generation
  document.getElementById('gen-min').value = gameState.currentGeneration;
  document.getElementById('gen-max').value = gameState.currentGeneration;
}

function updateGenerationTimeline() {
  const container = document.getElementById('timeline-container');
  container.innerHTML = '';
  
  // Create generation markers up to max generation + 1
  for (let gen = 1; gen <= Math.max(gameState.maxGeneration + 1, 12); gen++) {
    const marker = document.createElement('div');
    marker.className = 'timeline-gen';
    marker.textContent = gen;
    marker.onclick = () => setCurrentGeneration(gen);
    
    if (gen === gameState.currentGeneration) {
      marker.classList.add('active');
    }
    
    container.appendChild(marker);
  }
  
  document.getElementById('current-gen-display').textContent = `Generation ${gameState.currentGeneration}`;
}

function changeGeneration(delta) {
  const newGen = gameState.currentGeneration + delta;
  if (newGen >= 1) {
    setCurrentGeneration(newGen);
  }
}

function setCurrentGeneration(gen) {
  gameState.currentGeneration = gen;
  if (gen > gameState.maxGeneration) {
    gameState.maxGeneration = gen;
  }
  
  updateGenerationTimeline();
  updateGlobalParametersDisplay();
  updatePlayerResourceDisplay();
  updateBoardDisplay();
  
  // Update move form generation defaults
  document.getElementById('gen-min').value = gen;
  document.getElementById('gen-max').value = gen;
}

function updateGlobalParametersDisplay() {
  // Find the most recent values for current generation
  const temp = findParameterValue('temperature', gameState.currentGeneration);
  const oxygen = findParameterValue('oxygen', gameState.currentGeneration);
  const oceans = findParameterValue('oceans', gameState.currentGeneration);
  
  document.getElementById('temperature').value = temp;
  document.getElementById('oxygen').value = oxygen;
  document.getElementById('oceans').value = oceans;
}

function findParameterValue(param, generation) {
  const values = gameState.globalParameters[param] || [];
  // Find the latest value <= current generation
  const sorted = values.filter(v => v.generation <= generation)
                       .sort((a, b) => b.generation - a.generation);
  return sorted.length > 0 ? sorted[0].value : 0;
}

function updateGlobalParameter(event) {
  const param = event.target.id;
  const value = parseInt(event.target.value);
  const generation = gameState.currentGeneration;
  
  // Remove existing entry for this generation and parameter
  gameState.globalParameters[param] = gameState.globalParameters[param]
    .filter(v => v.generation !== generation);
  
  // Add new entry
  gameState.globalParameters[param].push({
    generation: generation,
    value: value,
    certainty: "exact"
  });
  
  gameState.lastModified = Date.now();
}

function updatePlayerTabs() {
  const container = document.getElementById('resource-tabs');
  container.innerHTML = '';
  
  gameState.players.forEach((player, index) => {
    const tab = document.createElement('div');
    tab.className = 'tab';
    tab.textContent = player.name;
    tab.onclick = () => {
      currentPlayer = index;
      updatePlayerTabs();
      updatePlayerResourceDisplay();
    };
    
    if (index === currentPlayer) {
      tab.classList.add('active');
    }
    
    container.appendChild(tab);
  });
}

function updatePlayerResourceDisplay() {
  const player = gameState.players[currentPlayer];
  if (!player) return;
  
  const resources = gameState.playerResources[player.id] || {};
  const container = document.getElementById('resource-content');
  
  container.innerHTML = `
    <h4>${player.name} - Generation ${gameState.currentGeneration}</h4>
    <div class="resource-grid">
      <div class="resource-item">
        <label>MC:</label>
        <input type="number" value="${resources.mc || 0}" 
               onchange="updatePlayerResource(${player.id}, 'mc', this.value)">
      </div>
      <div class="resource-item">
        <label>Steel:</label>
        <input type="number" value="${resources.steel || 0}"
               onchange="updatePlayerResource(${player.id}, 'steel', this.value)">
      </div>
      <div class="resource-item">
        <label>Titanium:</label>
        <input type="number" value="${resources.titanium || 0}"
               onchange="updatePlayerResource(${player.id}, 'titanium', this.value)">
      </div>
      <div class="resource-item">
        <label>Plants:</label>
        <input type="number" value="${resources.plants || 0}"
               onchange="updatePlayerResource(${player.id}, 'plants', this.value)">
      </div>
      <div class="resource-item">
        <label>Energy:</label>
        <input type="number" value="${resources.energy || 0}"
               onchange="updatePlayerResource(${player.id}, 'energy', this.value)">
      </div>
      <div class="resource-item">
        <label>Heat:</label>
        <input type="number" value="${resources.heat || 0}"
               onchange="updatePlayerResource(${player.id}, 'heat', this.value)">
      </div>
      <div class="resource-item">
        <label>MC Prod:</label>
        <input type="number" value="${resources.mc_production || 0}"
               onchange="updatePlayerResource(${player.id}, 'mc_production', this.value)">
      </div>
      <div class="resource-item">
        <label>Steel Prod:</label>
        <input type="number" value="${resources.steel_production || 0}"
               onchange="updatePlayerResource(${player.id}, 'steel_production', this.value)">
      </div>
      <div class="resource-item">
        <label>Energy Prod:</label>
        <input type="number" value="${resources.energy_production || 0}"
               onchange="updatePlayerResource(${player.id}, 'energy_production', this.value)">
      </div>
    </div>
  `;
}

function updatePlayerResource(playerId, resource, value) {
  if (!gameState.playerResources[playerId]) {
    gameState.playerResources[playerId] = {};
  }
  
  gameState.playerResources[playerId][resource] = parseInt(value) || 0;
  gameState.playerResources[playerId].generation = gameState.currentGeneration;
  gameState.lastModified = Date.now();
}

function updateMovePlayerOptions() {
  const select = document.getElementById('move-player');
  select.innerHTML = '';
  
  gameState.players.forEach((player, index) => {
    const option = document.createElement('option');
    option.value = player.id;
    option.textContent = player.name;
    if (index === currentPlayer) {
      option.selected = true;
    }
    select.appendChild(option);
  });
}

function updateMoveForm() {
  // Could add logic here to show/hide specific fields based on move type
  // For now, all fields are shown for all move types
}

function syncGenerationRange() {
  const minGen = parseInt(document.getElementById('gen-min').value);
  const maxGen = parseInt(document.getElementById('gen-max').value);
  
  // Ensure max is at least equal to min
  if (maxGen < minGen) {
    document.getElementById('gen-max').value = minGen;
  }
}

function addMove() {
  const playerId = parseInt(document.getElementById('move-player').value);
  const genMin = parseInt(document.getElementById('gen-min').value) || 1;
  const genMax = parseInt(document.getElementById('gen-max').value) || genMin;
  const moveType = document.getElementById('move-type').value;
  const details = document.getElementById('move-details').value.trim();
  const notes = document.getElementById('move-notes').value.trim();
  const certainty = document.getElementById('move-certainty').value;
  
  if (!details) {
    alert('Please enter move details');
    return;
  }
  
  const move = {
    id: generateId(),
    player: playerId,
    generation: { min: genMin, max: genMax },
    type: moveType,
    details: details,
    notes: notes,
    certainty: certainty,
    timestamp: Date.now()
  };
  
  gameState.moves.push(move);
  gameState.lastModified = Date.now();
  
  // Update max generation if needed
  if (genMax > gameState.maxGeneration) {
    gameState.maxGeneration = genMax;
    updateGenerationTimeline();
  }
  
  // Clear form
  document.getElementById('move-details').value = '';
  document.getElementById('move-notes').value = '';
  
  updateMoveHistory();
}

function updateMoveHistory() {
  const container = document.getElementById('moves-list');
  container.innerHTML = '';
  
  // Sort moves by timestamp (most recent first)
  const sortedMoves = [...gameState.moves].sort((a, b) => b.timestamp - a.timestamp);
  
  sortedMoves.forEach(move => {
    const player = gameState.players.find(p => p.id === move.player);
    const playerName = player ? player.name : `Player ${move.player}`;
    
    const genText = move.generation.min === move.generation.max 
      ? `Gen ${move.generation.min}`
      : `Gen ${move.generation.min}-${move.generation.max}`;
    
    const moveElement = document.createElement('div');
    moveElement.className = 'move-item';
    moveElement.innerHTML = `
      <div class="move-header">
        <span class="move-player">${playerName}</span>
        <span class="move-generation">${genText}</span>
        <span class="move-type">${move.type.replace('_', ' ').toUpperCase()}</span>
        <span class="move-certainty certainty-${move.certainty}">${move.certainty.toUpperCase()}</span>
      </div>
      <div class="move-details">${move.details}</div>
      ${move.notes ? `<div class="move-notes">${move.notes}</div>` : ''}
    `;
    
    container.appendChild(moveElement);
  });
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function saveGame() {
  if (!gameState.name) {
    alert('Please set a game name first');
    return;
  }
  
  try {
    const savedGames = JSON.parse(localStorage.getItem('tmTrackerGames') || '{}');
    savedGames[gameState.id] = gameState;
    localStorage.setItem('tmTrackerGames', JSON.stringify(savedGames));
    
    alert(`Game "${gameState.name}" saved successfully!`);
  } catch (error) {
    alert('Error saving game: ' + error.message);
  }
}

function loadGame() {
  try {
    const savedGames = JSON.parse(localStorage.getItem('tmTrackerGames') || '{}');
    const gameIds = Object.keys(savedGames);
    
    if (gameIds.length === 0) {
      alert('No saved games found');
      return;
    }
    
    // For now, just load the most recent game
    // TODO: Create a proper game selection dialog
    const mostRecentId = gameIds.reduce((latest, id) => {
      return savedGames[id].lastModified > savedGames[latest].lastModified ? id : latest;
    });
    
    gameState = savedGames[mostRecentId];
    setupMode = false;
    showGameTracking();
    
    alert(`Loaded game "${gameState.name}"`);
  } catch (error) {
    alert('Error loading game: ' + error.message);
  }
}

function exportGame() {
  if (!gameState.name) {
    alert('No game to export');
    return;
  }
  
  try {
    const exportData = JSON.stringify(gameState, null, 2);
    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${gameState.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
  } catch (error) {
    alert('Error exporting game: ' + error.message);
  }
}

// Board Visualization Functions
function initializeBoard() {
  if (typeof window.BoardData === 'undefined') {
    console.error('BoardData not loaded');
    return;
  }
  
  boardData = window.BoardData.BOARDS[gameState.map];
  if (!boardData) {
    console.error(`Board data not found for map: ${gameState.map}`);
    return;
  }
  
  // Initialize board state for current generation if it doesn't exist
  if (!gameState.boardState[gameState.currentGeneration]) {
    gameState.boardState[gameState.currentGeneration] = {
      tiles: {},
      generation: gameState.currentGeneration
    };
  }
}

function updateBoardDisplay() {
  const container = document.getElementById('board-container');
  if (!container || !boardData) return;
  
  // Update generation indicator
  document.getElementById('board-generation').textContent = gameState.currentGeneration;
  
  // Create board grid
  const grid = document.createElement('div');
  grid.className = 'board-grid';
  
  // Render hexes
  boardData.hexes.forEach(hex => {
    const hexElement = document.createElement('div');
    hexElement.className = `hex ${hex.type}`;
    hexElement.id = `hex-${hex.id}`;
    hexElement.style.gridColumn = hex.x + 1;
    hexElement.style.gridRow = hex.y + 1;
    
    // Check if there's a tile placed on this hex
    const currentBoardState = gameState.boardState[gameState.currentGeneration];
    const tile = currentBoardState?.tiles[hex.id];
    
    if (tile) {
      hexElement.classList.add(tile.type);
      hexElement.setAttribute('data-player', tile.playerId);
    }
    
    // Add bonuses
    if (hex.bonuses && hex.bonuses.length > 0) {
      const bonusContainer = document.createElement('div');
      bonusContainer.className = 'hex-bonuses';
      
      hex.bonuses.forEach(bonus => {
        const bonusIcon = document.createElement('div');
        bonusIcon.className = `bonus-icon bonus-${bonus}`;
        bonusIcon.textContent = window.BoardData.BONUS_TYPES[bonus]?.symbol || bonus;
        bonusContainer.appendChild(bonusIcon);
      });
      
      hexElement.appendChild(bonusContainer);
    }
    
    // Add click handler
    hexElement.addEventListener('click', () => selectHex(hex));
    
    grid.appendChild(hexElement);
  });
  
  container.innerHTML = '';
  container.appendChild(grid);
}

function selectHex(hex) {
  // Remove previous selection
  document.querySelectorAll('.hex.selected').forEach(el => {
    el.classList.remove('selected');
  });
  
  // Select new hex
  const hexElement = document.getElementById(`hex-${hex.id}`);
  if (hexElement) {
    hexElement.classList.add('selected');
    selectedHex = hex;
  }
}

function toggleTilePlacement() {
  if (!selectedHex) {
    alert('Please select a hex first');
    return;
  }
  
  const tileType = document.getElementById('tile-type-select').value;
  const playerId = gameState.players[currentPlayer].id;
  
  placeTile(selectedHex.id, tileType, playerId);
}

function placeTile(hexId, tileType, playerId) {
  // Validate placement
  const hex = boardData.hexes.find(h => h.id === hexId);
  if (!hex) return;
  
  if (hex.type === 'ocean' && !['ocean'].includes(tileType)) {
    alert('Can only place ocean tiles on ocean spaces');
    return;
  }
  
  // Update board state
  if (!gameState.boardState[gameState.currentGeneration]) {
    gameState.boardState[gameState.currentGeneration] = {
      tiles: {},
      generation: gameState.currentGeneration
    };
  }
  
  gameState.boardState[gameState.currentGeneration].tiles[hexId] = {
    type: tileType,
    playerId: playerId,
    generation: gameState.currentGeneration
  };
  
  // Add corresponding move
  const player = gameState.players.find(p => p.id === playerId);
  const move = {
    id: generateId(),
    player: playerId,
    generation: { min: gameState.currentGeneration, max: gameState.currentGeneration },
    type: 'tile_placed',
    details: `${tileType} at ${hexId}`,
    notes: `Placed by ${player?.name || 'unknown'}`,
    certainty: 'exact',
    timestamp: Date.now(),
    hexId: hexId,
    tileType: tileType
  };
  
  gameState.moves.push(move);
  gameState.lastModified = Date.now();
  
  // Update displays
  updateBoardDisplay();
  updateMoveHistory();
}

// AI Integration Functions
async function getAISuggestions() {
  const prompt = document.getElementById('ai-prompt').value.trim();
  const apiKey = document.getElementById('openrouter-key').value.trim();
  const model = document.getElementById('ai-model').value;
  
  if (!prompt) {
    alert('Please enter a description of what you observed');
    return;
  }
  
  if (!apiKey) {
    alert('Please enter your OpenRouter API key');
    return;
  }
  
  const resultsContainer = document.getElementById('ai-suggestions-results');
  resultsContainer.innerHTML = '<div class="ai-loading">🤖 Analyzing game state and generating suggestions...</div>';
  
  try {
    const suggestions = await queryAIForMoves(prompt, apiKey, model);
    displayAISuggestions(suggestions);
  } catch (error) {
    resultsContainer.innerHTML = `<div class="ai-error">Error: ${error.message}</div>`;
  }
}

async function queryAIForMoves(userPrompt, apiKey, model) {
  const gameContext = generateGameContext();
  
  const systemPrompt = `You are an expert Terraforming Mars game analyst. Analyze the game state and user observations to suggest specific moves that likely occurred.

Current game state:
- Generation: ${gameState.currentGeneration}
- Players: ${gameState.players.map(p => `${p.name} (${p.corporation})`).join(', ')}
- Map: ${gameState.map}
- Temperature: ${findParameterValue('temperature', gameState.currentGeneration)}°C
- Oxygen: ${findParameterValue('oxygen', gameState.currentGeneration)}%
- Oceans: ${findParameterValue('oceans', gameState.currentGeneration)}

Recent moves: ${JSON.stringify(gameState.moves.slice(-5), null, 2)}

Based on the user's observations, suggest 2-4 specific moves with:
1. Player who made the move
2. Type of move (card_played, standard_project, milestone, award, etc.)
3. Specific details (card name, resource changes, etc.)
4. Confidence level (high/medium/low)
5. Brief reasoning

Format as JSON array of move objects.`;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;
  
  try {
    return JSON.parse(content);
  } catch (e) {
    // If JSON parsing fails, try to extract JSON from the response
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Could not parse AI response as JSON');
  }
}

function generateGameContext() {
  return {
    generation: gameState.currentGeneration,
    players: gameState.players,
    globalParameters: {
      temperature: findParameterValue('temperature', gameState.currentGeneration),
      oxygen: findParameterValue('oxygen', gameState.currentGeneration),
      oceans: findParameterValue('oceans', gameState.currentGeneration)
    },
    recentMoves: gameState.moves.slice(-10),
    boardState: gameState.boardState[gameState.currentGeneration]
  };
}

function displayAISuggestions(suggestions) {
  const container = document.getElementById('ai-suggestions-results');
  
  if (!Array.isArray(suggestions) || suggestions.length === 0) {
    container.innerHTML = '<div class="ai-error">No suggestions generated. Try providing more specific details.</div>';
    return;
  }
  
  let html = '';
  suggestions.forEach((suggestion, index) => {
    html += `
      <div class="ai-suggestion-item" onclick="selectAISuggestion(${index})">
        <div class="ai-suggestion-header">
          <span class="move-player">${suggestion.player || 'Unknown Player'}</span>
          <span class="ai-suggestion-confidence">${suggestion.confidence || 'medium'} confidence</span>
        </div>
        <div class="ai-suggestion-details">
          <strong>${suggestion.type || 'unknown'}</strong>: ${suggestion.details || 'No details provided'}
        </div>
        ${suggestion.reasoning ? `<div class="ai-suggestion-reasoning">${suggestion.reasoning}</div>` : ''}
      </div>
    `;
  });
  
  container.innerHTML = html;
  
  // Store suggestions for selection
  window.currentAISuggestions = suggestions;
}

function selectAISuggestion(index) {
  const suggestions = window.currentAISuggestions;
  if (!suggestions || !suggestions[index]) return;
  
  // Remove previous selections
  document.querySelectorAll('.ai-suggestion-item.selected').forEach(el => {
    el.classList.remove('selected');
  });
  
  // Select clicked suggestion
  const suggestionElements = document.querySelectorAll('.ai-suggestion-item');
  if (suggestionElements[index]) {
    suggestionElements[index].classList.add('selected');
  }
  
  // Populate move form with suggestion
  const suggestion = suggestions[index];
  const playerSelect = document.getElementById('move-player');
  const moveTypeSelect = document.getElementById('move-type');
  const detailsInput = document.getElementById('move-details');
  const notesInput = document.getElementById('move-notes');
  const certaintySelect = document.getElementById('move-certainty');
  
  // Find player by name
  const player = gameState.players.find(p => 
    p.name.toLowerCase().includes(suggestion.player?.toLowerCase()) ||
    suggestion.player?.toLowerCase().includes(p.name.toLowerCase())
  );
  
  if (player) {
    playerSelect.value = player.id;
  }
  
  if (suggestion.type) {
    // Map AI suggestion type to form options
    const typeMap = {
      'card_played': 'card_played',
      'cards_played': 'cards_played', 
      'standard_project': 'standard_project',
      'milestone': 'milestone',
      'award': 'award',
      'tile_placed': 'greeneries_built'
    };
    
    if (typeMap[suggestion.type]) {
      moveTypeSelect.value = typeMap[suggestion.type];
    }
  }
  
  if (suggestion.details) {
    detailsInput.value = suggestion.details;
  }
  
  if (suggestion.reasoning) {
    notesInput.value = `AI suggestion: ${suggestion.reasoning}`;
  }
  
  // Set certainty based on AI confidence
  const confidenceMap = {
    'high': 'estimated',
    'medium': 'uncertain', 
    'low': 'uncertain'
  };
  
  certaintySelect.value = confidenceMap[suggestion.confidence] || 'uncertain';
}

async function suggestBoardMoves() {
  const apiKey = document.getElementById('openrouter-key').value.trim();
  
  if (!apiKey) {
    alert('Please enter your OpenRouter API key first');
    return;
  }
  
  const boardContext = `Current board state: ${JSON.stringify(gameState.boardState[gameState.currentGeneration], null, 2)}`;
  
  try {
    const suggestions = await queryAIForMoves(
      `Suggest likely tile placements based on current board state and recent moves. ${boardContext}`,
      apiKey,
      document.getElementById('ai-model').value
    );
    
    displayAISuggestions(suggestions);
  } catch (error) {
    alert(`Error getting board suggestions: ${error.message}`);
  }
}

// API Key Management
function loadAPIKey() {
  // Load saved API key or use the provided one
  const savedKey = localStorage.getItem('tmTracker_openrouter_key');
  const providedKey = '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';
  
  const keyInput = document.getElementById('openrouter-key');
  if (keyInput) {
    keyInput.value = savedKey || providedKey;
  }
}

function saveAPIKey() {
  const keyInput = document.getElementById('openrouter-key');
  if (keyInput && keyInput.value.trim()) {
    localStorage.setItem('tmTracker_openrouter_key', keyInput.value.trim());
  }
}

// Export functions for external use
window.tmTracker = {
  gameState,
  saveGame,
  loadGame,
  exportGame,
  boardData,
  placeTile,
  selectHex
};