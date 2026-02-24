import { Vector2 } from './AI';
import { PerlinNoise } from './Noise';

export const CELL_SIZE = 36;

// Simple priority queue for A*
class PriorityQueue<T> {
  private items: { item: T; priority: number }[] = [];

  enqueue(item: T, priority: number) {
    this.items.push({ item, priority });
    this.items.sort((a, b) => a.priority - b.priority);
  }

  dequeue(): T | undefined {
    return this.items.shift()?.item;
  }

  get length(): number {
    return this.items.length;
  }
}

export type TerrainType = 'plain' | 'mountain' | 'river' | 'forest' | 'city';

export interface Tile {
  x: number;
  y: number;
  type: TerrainType;
  walkable: boolean;
  cost: number;
}

export const TerrainRules = {
  plain: { walkable: true, cost: 1, color: '#90EE90' },
  mountain: { walkable: false, cost: Infinity, color: '#808080' },
  river: { walkable: false, cost: Infinity, color: '#87CEEB' }, // Could be walkable with ships later
  forest: { walkable: true, cost: 2, color: '#228B22' },
  city: { walkable: true, cost: 1, color: '#FFD700' }
};

export class GridMap {
  width: number;
  height: number;
  tiles: Tile[][];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.tiles = [];
    this.generate();
  }

  // Generate Map with more controlled terrain
  generate() {
    this.tiles = [];
    const elevationNoise = new PerlinNoise(Math.random());
    const moistureNoise = new PerlinNoise(Math.random());

    for (let y = 0; y < this.height; y++) {
      const row: Tile[] = [];
      for (let x = 0; x < this.width; x++) {
        // Normalize coordinates for noise
        const nx = x / 15;
        const ny = y / 15;

        const elevation = elevationNoise.noise(nx, ny, 0);
        const moisture = moistureNoise.noise(nx + 100, ny + 100, 0); // Offset for variation

        let type: TerrainType = 'plain';

        // Elevation based logic
        if (elevation < -0.3) {
             type = 'river';
        } else if (elevation > 0.4) {
             type = 'mountain';
        } else {
             // Plains or Forest based on moisture
             if (moisture > 0.2) {
                 type = 'forest';
             } else {
                 type = 'plain';
             }
        }
        
        // Ensure center area (around 30,25) is plain
        const distToStart = Math.sqrt(Math.pow(x - 30, 2) + Math.pow(y - 25, 2));
        if (distToStart < 5) {
          type = 'plain';
        }

        row.push({
          x, y, type,
          walkable: TerrainRules[type].walkable,
          cost: TerrainRules[type].cost
        });
      }
      this.tiles.push(row);
    }
  }

  // A* Pathfinding (Hex)
  findPath(start: Vector2, end: Vector2): Vector2[] {
    // Bounds check
    if (start.x < 0 || start.x >= this.width || start.y < 0 || start.y >= this.height ||
        end.x < 0 || end.x >= this.width || end.y < 0 || end.y >= this.height) {
      return [];
    }

    const startNode = this.tiles[Math.floor(start.y)][Math.floor(start.x)];
    const endNode = this.tiles[Math.floor(end.y)][Math.floor(end.x)];

    if (!endNode.walkable) return [];

    const frontier = new PriorityQueue<Tile>();
    frontier.enqueue(startNode, 0);

    const cameFrom = new Map<Tile, Tile | null>();
    const costSoFar = new Map<Tile, number>();

    cameFrom.set(startNode, null);
    costSoFar.set(startNode, 0);

    let iterations = 0;
    const MAX_ITERATIONS = 5000;

    while (frontier.length > 0) {
      iterations++;
      if (iterations > MAX_ITERATIONS) break;

      const current = frontier.dequeue()!;

      if (current === endNode) break;

      const neighbors = this.getNeighbors(current);
      for (const next of neighbors) {
        const newCost = (costSoFar.get(current) || 0) + next.cost;
        if (!costSoFar.has(next) || newCost < (costSoFar.get(next) || Infinity)) {
          costSoFar.set(next, newCost);
          const priority = newCost + this.heuristic(next, endNode);
          frontier.enqueue(next, priority);
          cameFrom.set(next, current);
        }
      }
    }

    // Reconstruct path
    const path: Vector2[] = [];
    let curr: Tile | null | undefined = endNode;
    
    if (!cameFrom.has(endNode)) return [];

    while (curr && curr !== startNode) {
      path.push(new Vector2(curr.x, curr.y));
      curr = cameFrom.get(curr);
    }

    return path.reverse();
  }

  // Hex Neighbors (Odd-r offset)
  private getNeighbors(node: Tile): Tile[] {
    // Directions for Odd-r offset coordinates
    // Even rows vs Odd rows
    const parity = node.y & 1;
    const dirs = parity === 0 ?
      // Even row
      [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]] :
      // Odd row
      [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];

    const results: Tile[] = [];

    for (const [dx, dy] of dirs) {
      const nx = node.x + dx;
      const ny = node.y + dy;

      if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height) {
        const tile = this.tiles[ny][nx];
        if (tile.walkable) {
          results.push(tile);
        }
      }
    }
    return results;
  }

  // Hex Heuristic (Cube distance)
  private heuristic(a: Tile, b: Tile): number {
    // Convert Odd-r to Cube
    const ac = this.offsetToCube(a);
    const bc = this.offsetToCube(b);
    return Math.max(Math.abs(ac.q - bc.q), Math.abs(ac.r - bc.r), Math.abs(ac.s - bc.s));
  }

  private offsetToCube(hex: {x: number, y: number}) {
    const q = hex.x - (hex.y - (hex.y & 1)) / 2;
    const r = hex.y;
    return { q, r, s: -q - r };
  }
}
