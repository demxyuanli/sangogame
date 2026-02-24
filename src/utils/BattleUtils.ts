import { PerlinNoise } from './Noise';

// Map Constants
export const BATTLE_MAP_WIDTH = 2000;
export const BATTLE_MAP_HEIGHT = 2000;
export const TILE_SIZE = 40; // Size of each tile
export const MAP_COLS = Math.ceil(BATTLE_MAP_WIDTH / TILE_SIZE);
export const MAP_ROWS = Math.ceil(BATTLE_MAP_HEIGHT / TILE_SIZE);

export type BattleTerrainType = 'grass' | 'forest' | 'water' | 'mountain';

export interface BattleTile {
  x: number; // Grid X
  y: number; // Grid Y
  type: BattleTerrainType;
  walkable: boolean;
  cost: number; // Movement cost multiplier (1 = normal, >1 = slow)
}

export interface Obstacle {
  id: string;
  x: number;
  y: number;
  radius: number;
  type: 'rock' | 'tree';
}

export interface Treasure {
  id: string;
  x: number;
  y: number;
  type: 'hp' | 'strength' | 'weapon' | 'artifact';
  value: number; // Amount or ID
  name: string;
}

export interface BattleMap {
  tiles: BattleTile[][];
  obstacles: Obstacle[];
  treasures: Treasure[];
}

export const TERRAIN_CONFIG: Record<BattleTerrainType, { walkable: boolean; cost: number; color: string }> = {
  grass: { walkable: true, cost: 1.0, color: '#556B2F' },
  forest: { walkable: true, cost: 2.0, color: '#228B22' },
  water: { walkable: false, cost: Infinity, color: '#4682B4' },
  mountain: { walkable: false, cost: Infinity, color: '#808080' }
};

export const generateBattleMap = (_obstacleCount: number, treasureCount: number): BattleMap => {
  const tiles: BattleTile[][] = [];
  const obstacles: Obstacle[] = [];
  const treasures: Treasure[] = [];

  // 1. Generate Terrain Tiles (Perlin Noise)
  const noise = new PerlinNoise(Math.random());
  
  for (let y = 0; y < MAP_ROWS; y++) {
    const row: BattleTile[] = [];
    for (let x = 0; x < MAP_COLS; x++) {
      const value = noise.noise(x / 10, y / 10, 0); // Scale determines frequency
      let type: BattleTerrainType = 'grass';
      
      // Thresholds
      if (value < -0.3) type = 'water';
      else if (value > 0.4) type = 'mountain';
      else if (value > 0.15) type = 'forest';
      
      // Ensure center area is walkable (spawn area)
      const distToCenter = Math.sqrt(Math.pow(x - MAP_COLS/2, 2) + Math.pow(y - MAP_ROWS/2, 2));
      if (distToCenter < 10) type = 'grass';

      row.push({
        x, y, type,
        walkable: TERRAIN_CONFIG[type].walkable,
        cost: TERRAIN_CONFIG[type].cost
      });
    }
    tiles.push(row);
  }

  // 2. Generate Obstacles (Decorations mostly now, but still collidable if needed)
  // We can use obstacles to represent trees in forest tiles or rocks in mountain tiles
  // Or keep them as separate entities. Let's keep separate entities for dynamic cover?
  // Actually, if we have tiles, we don't strictly need circular obstacles unless we want them as distinct objects.
  // Let's remove random obstacles and instead spawn them based on terrain type for visual flavor.
  // Or keep specific obstacles like big rocks or fallen logs.
  
  // Let's iterate tiles and spawn obstacles in forest/mountain edges
  for (let y = 0; y < MAP_ROWS; y++) {
      for (let x = 0; x < MAP_COLS; x++) {
          const tile = tiles[y][x];
          if (tile.type === 'forest' && Math.random() < 0.1) {
              obstacles.push({
                  id: `tree_${x}_${y}`,
                  x: x * TILE_SIZE + TILE_SIZE/2,
                  y: y * TILE_SIZE + TILE_SIZE/2,
                  radius: 15,
                  type: 'tree'
              });
          }
          if (tile.type === 'mountain' && Math.random() < 0.1) {
               obstacles.push({
                  id: `rock_${x}_${y}`,
                  x: x * TILE_SIZE + TILE_SIZE/2,
                  y: y * TILE_SIZE + TILE_SIZE/2,
                  radius: 15,
                  type: 'rock'
              });
          }
      }
  }

  // 3. Generate Treasures (Ensure reachable)
  const treasureTypes: Treasure['type'][] = ['hp', 'strength', 'weapon', 'artifact'];
  
  let tCount = 0;
  let attempts = 0;
  while (tCount < treasureCount && attempts < 1000) {
    attempts++;
    const tx = Math.floor(Math.random() * MAP_COLS);
    const ty = Math.floor(Math.random() * MAP_ROWS);
    
    if (tiles[ty][tx].walkable) {
        const type = treasureTypes[Math.floor(Math.random() * treasureTypes.length)];
        let value = 0;
        let name = '';
    
        switch (type) {
          case 'hp': value = 200; name = 'Healing Potion'; break;
          case 'strength': value = 1.2; name = 'Power Scroll'; break;
          case 'weapon': value = 0; name = 'Weapon Crate'; break;
          case 'artifact': value = 1; name = 'Ancient Artifact'; break;
        }
    
        treasures.push({
          id: `chest_${tCount}`,
          x: tx * TILE_SIZE + TILE_SIZE/2,
          y: ty * TILE_SIZE + TILE_SIZE/2,
          type,
          value,
          name
        });
        tCount++;
    }
  }

  return { tiles, obstacles, treasures };
};
