import Phaser from 'phaser';
import { GridMap, CELL_SIZE, TerrainType } from '../utils/Pathfinding';
import { Vector2 } from '../utils/AI';
import { createHexTile } from '../utils/HexPixelAssets';
import citiesData from '../data/cities.json';

export interface SceneData {
  gridMap: GridMap;
  playerPos: Vector2;
  enemies: any[];
  onMoveTo: (x: number, y: number) => void;
  onEnterCity: (cityId: string) => void;
  onBattle: (enemyId: string) => void;
}

export class StrategyScene extends Phaser.Scene {
  private map!: GridMap;
  private player!: Phaser.GameObjects.Sprite;
  private enemiesGroup!: Phaser.GameObjects.Group;
  private pathGraphics!: Phaser.GameObjects.Graphics;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasdKeys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  
  // Data from React
  private sceneData!: SceneData;
  private currentPath: Vector2[] = [];
  private isDragging: boolean = false;
  private lastPointerPos: Vector2 = new Vector2(0, 0);

  // Hex Dimensions
  private HEX_SIZE = CELL_SIZE / 1.5;
  private HEX_WIDTH = Math.sqrt(3) * this.HEX_SIZE;
  private HEX_HEIGHT = 2 * this.HEX_SIZE;

  constructor() {
    super({ key: 'StrategyScene' });
  }

  init(data: SceneData) {
    this.sceneData = data;
    this.map = data.gridMap;
  }

  preload() {
    // Generate Textures from Canvas
    const types: TerrainType[] = ['plain', 'mountain', 'river', 'forest', 'city'];
    
    types.forEach(type => {
      if (!this.textures.exists(type)) {
        const canvas = createHexTile(this.HEX_SIZE, type);
        this.textures.addCanvas(type, canvas);
      }
    });

    // Generate Player Texture (Army)
    if (!this.textures.exists('player_army')) {
        const pCanvas = document.createElement('canvas');
        pCanvas.width = 32;
        pCanvas.height = 32;
        const ctx = pCanvas.getContext('2d')!;
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(16, 16, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
        this.textures.addCanvas('player_army', pCanvas);
    }

    // Generate Enemy Texture
    if (!this.textures.exists('enemy_army')) {
        const eCanvas = document.createElement('canvas');
        eCanvas.width = 32;
        eCanvas.height = 32;
        const ctx = eCanvas.getContext('2d')!;
        ctx.fillStyle = '#F00';
        ctx.beginPath();
        ctx.arc(16, 16, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
        this.textures.addCanvas('enemy_army', eCanvas);
    }
  }

  create() {
    // Check if data is loaded
    if (!this.map || !this.sceneData) return;

    // Create Map
    this.createMap();

    // Create Player
    const pPos = this.hexToPixel(this.sceneData.playerPos.x, this.sceneData.playerPos.y);
    this.player = this.add.sprite(pPos.x, pPos.y, 'player_army');
    this.player.setDepth(10);

    // Create Enemies Group
    this.enemiesGroup = this.add.group();
    this.updateEnemies(this.sceneData.enemies);

    // Path Graphics
    this.pathGraphics = this.add.graphics();
    this.pathGraphics.setDepth(5);

    // Input
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.on('pointermove', this.handlePointerMove, this);

    // Camera Controls
    if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasdKeys = this.input.keyboard.addKeys({
            W: Phaser.Input.Keyboard.KeyCodes.W,
            A: Phaser.Input.Keyboard.KeyCodes.A,
            S: Phaser.Input.Keyboard.KeyCodes.S,
            D: Phaser.Input.Keyboard.KeyCodes.D
        }) as any;
    }
    
    // Center Camera initially
    this.cameras.main.centerOn(pPos.x, pPos.y);
  }

  update(_time: number, delta: number) {
    if (!this.player) return;
    this.handleCameraMovement(delta);
    
    // Update player visual position (lerp)
    const targetPixel = this.hexToPixel(this.sceneData.playerPos.x, this.sceneData.playerPos.y);
    // Simple distance check to snap or lerp
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, targetPixel.x, targetPixel.y) > 1) {
        const speed = 0.2; // Lerp factor
        this.player.x += (targetPixel.x - this.player.x) * speed;
        this.player.y += (targetPixel.y - this.player.y) * speed;
    }
    
    // Draw Path if exists
    this.drawPath();
  }

  // --- Helpers ---

  updateData(data: Partial<SceneData>) {
      if (!this.sceneData) return;

      if (data.playerPos) {
          this.sceneData.playerPos = data.playerPos;
      }
      if (data.enemies) {
          this.sceneData.enemies = data.enemies;
          if (this.enemiesGroup) {
              this.updateEnemies(data.enemies);
          }
      }
      if (data.gridMap) {
          // If map changes completely, might need to recreate, but usually static
      }
  }

  updateEnemies(enemies: any[]) {
      this.enemiesGroup.clear(true, true);
      enemies.forEach(enemy => {
          const pos = this.hexToPixel(enemy.pos.x, enemy.pos.y);
          const sprite = this.add.sprite(pos.x, pos.y, 'enemy_army');
          sprite.setDepth(9);
          this.enemiesGroup.add(sprite);
      });
  }

  private createMap() {
    for (let y = 0; y < this.map.height; y++) {
      for (let x = 0; x < this.map.width; x++) {
        const tile = this.map.tiles[y][x];
        const pos = this.hexToPixel(x, y);
        
        this.add.image(pos.x, pos.y, tile.type);
      }
    }

    // Add Cities Overlay
    citiesData.forEach(city => {
       if (city.x < this.map.width && city.y < this.map.height) {
           const pos = this.hexToPixel(city.x, city.y);
           const text = this.add.text(pos.x, pos.y - 20, city.name, {
               fontSize: '12px',
               color: '#FFF',
               stroke: '#000',
               strokeThickness: 3
           }).setOrigin(0.5);
           text.setDepth(2);
       }
    });
  }

  private hexToPixel(gx: number, gy: number) {
    const x = (gx + (gy % 2) * 0.5) * this.HEX_WIDTH;
    const y = gy * (this.HEX_HEIGHT * 0.75);
    return { x, y };
  }

  private pixelToHex(x: number, y: number) {
      const q = (Math.sqrt(3)/3 * x  -  1/3 * y) / this.HEX_SIZE;
      const r = (2/3 * y) / this.HEX_SIZE;
      return this.cubeRound(q, r, -q-r);
  }

  private cubeRound(fracQ: number, fracR: number, fracS: number) {
      let q = Math.round(fracQ);
      let r = Math.round(fracR);
      let s = Math.round(fracS);

      const q_diff = Math.abs(q - fracQ);
      const r_diff = Math.abs(r - fracR);
      const s_diff = Math.abs(s - fracS);

      if (q_diff > r_diff && q_diff > s_diff) {
          q = -r - s;
      } else if (r_diff > s_diff) {
          r = -q - s;
      } else {
          s = -q - r;
      }
      
      // Convert Cube to Odd-r
      const col = q + (r - (r&1)) / 2;
      const row = r;
      return { x: col, y: row };
  }

  private handleCameraMovement(delta: number) {
      const speed = 0.5 * delta;
      if (this.cursors.left.isDown || this.wasdKeys.A.isDown) {
          this.cameras.main.scrollX -= speed;
      }
      else if (this.cursors.right.isDown || this.wasdKeys.D.isDown) {
          this.cameras.main.scrollX += speed;
      }

      if (this.cursors.up.isDown || this.wasdKeys.W.isDown) {
          this.cameras.main.scrollY -= speed;
      }
      else if (this.cursors.down.isDown || this.wasdKeys.S.isDown) {
          this.cameras.main.scrollY += speed;
      }
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer) {
      if (pointer.button === 0) { // Left Click
          this.isDragging = true;
          this.lastPointerPos.x = pointer.x;
          this.lastPointerPos.y = pointer.y;
      }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer) {
      if (this.isDragging) {
          const dx = pointer.x - this.lastPointerPos.x;
          const dy = pointer.y - this.lastPointerPos.y;
          
          this.cameras.main.scrollX -= dx;
          this.cameras.main.scrollY -= dy;
          
          this.lastPointerPos.x = pointer.x;
          this.lastPointerPos.y = pointer.y;
      }
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer) {
      if (this.isDragging) {
          // Check if it was a click or a drag
          const dist = Phaser.Math.Distance.Between(pointer.downX, pointer.downY, pointer.upX, pointer.upY);
          this.isDragging = false;
          
          if (dist < 5) {
              // Click!
              // Adjust for Camera Scroll
              const worldX = pointer.worldX;
              const worldY = pointer.worldY;
              
              const hex = this.pixelToHex(worldX, worldY);
              if (hex.x >= 0 && hex.x < this.map.width && hex.y >= 0 && hex.y < this.map.height) {
                  console.log(`Clicked Hex: ${hex.x}, ${hex.y}`);
                  
                  // Check City
                  const city = citiesData.find(c => c.x === hex.x && c.y === hex.y);
                  if (city && hex.x === this.sceneData.playerPos.x && hex.y === this.sceneData.playerPos.y) {
                      this.sceneData.onEnterCity(city.id);
                  } else {
                      this.sceneData.onMoveTo(hex.x, hex.y);
                  }
              }
          }
      }
  }
  
  public setPath(path: Vector2[]) {
      this.currentPath = path;
  }

  private drawPath() {
      this.pathGraphics.clear();
      if (this.currentPath.length > 0) {
          this.pathGraphics.lineStyle(3, 0xFFFFFF, 0.8);
          this.pathGraphics.beginPath();
          
          const pPos = this.hexToPixel(this.sceneData.playerPos.x, this.sceneData.playerPos.y);
          this.pathGraphics.moveTo(pPos.x, pPos.y);
          
          this.currentPath.forEach(p => {
              const pos = this.hexToPixel(p.x, p.y);
              this.pathGraphics.lineTo(pos.x, pos.y);
          });
          
          this.pathGraphics.strokePath();
      }
  }
}
