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
  playerResources: {}
};

// Current UI state
let currentPlayer = 0;
let setupMode = true;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
  initializeEventListeners();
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
    playerResources: {}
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

// Export functions for external use
window.tmTracker = {
  gameState,
  saveGame,
  loadGame,
  exportGame
};