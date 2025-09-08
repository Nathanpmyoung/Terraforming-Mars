// Board layout data for Terraforming Mars maps

// Tharsis board layout with hexagonal coordinates
// Each hex has: x, y coordinates, type (land/ocean), bonuses, restrictions
const THARSIS_BOARD = {
  name: "Tharsis",
  hexes: [
    // Row 1 (top)
    {id: "0,0", x: 0, y: 0, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "1,0", x: 1, y: 0, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "2,0", x: 2, y: 0, type: "ocean", bonuses: [], restrictions: [], oceanPlacement: true},
    {id: "3,0", x: 3, y: 0, type: "ocean", bonuses: [], restrictions: [], oceanPlacement: true},
    {id: "4,0", x: 4, y: 0, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    
    // Row 2
    {id: "0,1", x: 0, y: 1, type: "land", bonuses: ["steel", "steel"], restrictions: [], oceanPlacement: false},
    {id: "1,1", x: 1, y: 1, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "2,1", x: 2, y: 1, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "3,1", x: 3, y: 1, type: "ocean", bonuses: [], restrictions: [], oceanPlacement: true},
    {id: "4,1", x: 4, y: 1, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "5,1", x: 5, y: 1, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    
    // Row 3
    {id: "0,2", x: 0, y: 2, type: "land", bonuses: ["steel"], restrictions: [], oceanPlacement: false},
    {id: "1,2", x: 1, y: 2, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "2,2", x: 2, y: 2, type: "land", bonuses: ["card"], restrictions: [], oceanPlacement: false},
    {id: "3,2", x: 3, y: 2, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "4,2", x: 4, y: 2, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "5,2", x: 5, y: 2, type: "land", bonuses: ["steel"], restrictions: [], oceanPlacement: false},
    {id: "6,2", x: 6, y: 2, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    
    // Row 4
    {id: "0,3", x: 0, y: 3, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "1,3", x: 1, y: 3, type: "land", bonuses: ["plant"], restrictions: [], oceanPlacement: false},
    {id: "2,3", x: 2, y: 3, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "3,3", x: 3, y: 3, type: "land", bonuses: ["card"], restrictions: [], oceanPlacement: false},
    {id: "4,3", x: 4, y: 3, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "5,3", x: 5, y: 3, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "6,3", x: 6, y: 3, type: "ocean", bonuses: [], restrictions: [], oceanPlacement: true},
    {id: "7,3", x: 7, y: 3, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    
    // Row 5 (middle)
    {id: "1,4", x: 1, y: 4, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "2,4", x: 2, y: 4, type: "land", bonuses: ["plant"], restrictions: [], oceanPlacement: false},
    {id: "3,4", x: 3, y: 4, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "4,4", x: 4, y: 4, type: "land", bonuses: ["plant"], restrictions: [], oceanPlacement: false},
    {id: "5,4", x: 5, y: 4, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "6,4", x: 6, y: 4, type: "land", bonuses: ["titanium"], restrictions: [], oceanPlacement: false},
    {id: "7,4", x: 7, y: 4, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "8,4", x: 8, y: 4, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    
    // Row 6
    {id: "2,5", x: 2, y: 5, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "3,5", x: 3, y: 5, type: "land", bonuses: ["plant"], restrictions: [], oceanPlacement: false},
    {id: "4,5", x: 4, y: 5, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "5,5", x: 5, y: 5, type: "land", bonuses: ["plant"], restrictions: [], oceanPlacement: false},
    {id: "6,5", x: 6, y: 5, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "7,5", x: 7, y: 5, type: "land", bonuses: ["titanium", "titanium"], restrictions: [], oceanPlacement: false},
    {id: "8,5", x: 8, y: 5, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    
    // Row 7
    {id: "2,6", x: 2, y: 6, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "3,6", x: 3, y: 6, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "4,6", x: 4, y: 6, type: "land", bonuses: ["card"], restrictions: [], oceanPlacement: false},
    {id: "5,6", x: 5, y: 6, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "6,6", x: 6, y: 6, type: "ocean", bonuses: [], restrictions: [], oceanPlacement: true},
    {id: "7,6", x: 7, y: 6, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "8,6", x: 8, y: 6, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    
    // Row 8 (bottom)
    {id: "3,7", x: 3, y: 7, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    {id: "4,7", x: 4, y: 7, type: "ocean", bonuses: [], restrictions: [], oceanPlacement: true},
    {id: "5,7", x: 5, y: 7, type: "ocean", bonuses: [], restrictions: [], oceanPlacement: true},
    {id: "6,7", x: 6, y: 7, type: "ocean", bonuses: [], restrictions: [], oceanPlacement: true},
    {id: "7,7", x: 7, y: 7, type: "land", bonuses: [], restrictions: [], oceanPlacement: false},
    
    // Special locations
    {id: "4,8", x: 4, y: 8, type: "ocean", bonuses: [], restrictions: [], oceanPlacement: true},
    {id: "5,8", x: 5, y: 8, type: "ocean", bonuses: [], restrictions: [], oceanPlacement: true}
  ],
  
  // Ocean tiles that start the game
  initialOceans: [
    "2,0", "3,0", "3,1", "6,3", "6,6", "4,7", "5,7", "6,7", "4,8", "5,8"
  ],
  
  // Special board features
  volcanicAreas: ["0,1", "0,2"], // Tharsis volcanic area
  noctisCity: "1,4" // Noctis City reserved space
};

// Simplified board layouts for other maps (can be expanded later)
const HELLAS_BOARD = {
  name: "Hellas",
  // Simplified - would need full hex layout
  hexes: [],
  initialOceans: [],
  volcanicAreas: [],
  hellasOcean: true
};

const ELYSIUM_BOARD = {
  name: "Elysium", 
  // Simplified - would need full hex layout
  hexes: [],
  initialOceans: [],
  volcanicAreas: [],
  elysiumPlanitia: true
};

// Board registry
const BOARDS = {
  "Tharsis": THARSIS_BOARD,
  "Hellas": HELLAS_BOARD,
  "Elysium": ELYSIUM_BOARD
};

// Tile types and their properties
const TILE_TYPES = {
  empty: {
    name: "Empty",
    image: "images/tiles/empty.png",
    color: "#8B4513"
  },
  ocean: {
    name: "Ocean",
    image: "images/tiles/ocean.png",
    color: "#4169E1",
    placementRestriction: "oceanPlacement"
  },
  city: {
    name: "City", 
    image: "images/tiles/city.png",
    color: "#696969",
    adjacentBonus: "mc",
    restrictedByOcean: false
  },
  greenery: {
    name: "Greenery",
    image: "images/tiles/greenery.png", 
    color: "#228B22",
    oxygenBonus: true,
    adjacentBonus: "none",
    restrictedByOcean: false
  },
  greenery_no_o2: {
    name: "Greenery (No O2)",
    image: "images/tiles/greenery_no_O2.png",
    color: "#32CD32", 
    oxygenBonus: false,
    adjacentBonus: "none",
    restrictedByOcean: false
  },
  special: {
    name: "Special",
    image: "images/tiles/special.png",
    color: "#FFD700",
    restrictedByOcean: false
  }
};

// Resource bonus types that can appear on hexes
const BONUS_TYPES = {
  steel: {
    name: "Steel",
    color: "#8B4513",
    symbol: "⚙"
  },
  titanium: {
    name: "Titanium", 
    color: "#C0C0C0",
    symbol: "⬢"
  },
  plant: {
    name: "Plant",
    color: "#228B22", 
    symbol: "🌱"
  },
  card: {
    name: "Card Draw",
    color: "#4169E1",
    symbol: "📋"
  },
  mc: {
    name: "MegaCredit",
    color: "#DAA520",
    symbol: "¤"
  }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { BOARDS, TILE_TYPES, BONUS_TYPES };
} else {
  // Browser environment
  window.BoardData = { BOARDS, TILE_TYPES, BONUS_TYPES };
}