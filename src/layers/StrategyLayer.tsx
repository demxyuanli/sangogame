import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import citiesData from '../data/cities.json';
import { GridMap } from '../utils/Pathfinding';
import { Vector2 } from '../utils/AI';
import { TroopType, Faction } from '../types';
import Phaser from 'phaser';
import { StrategyScene } from '../scenes/StrategyScene';

// Initialize Map once (simulate static world data)
const WORLD_WIDTH = 80;
const WORLD_HEIGHT = 45;
const gridMap = new GridMap(WORLD_WIDTH, WORLD_HEIGHT);

// Override map tiles with cities
citiesData.forEach(city => {
  if (city.x < WORLD_WIDTH && city.y < WORLD_HEIGHT) {
    gridMap.tiles[city.y][city.x].type = 'city';
    gridMap.tiles[city.y][city.x].walkable = true;
    gridMap.tiles[city.y][city.x].cost = 1;
  }
});

interface StrategyEnemy {
  id: string;
  name: string;
  pos: Vector2;
  currentPath: Vector2[];
  lastMoveTime: number;
  // Config for battle
  troopCount: number;
  troopType: TroopType;
  faction: Faction;
  difficulty: number;
}

const StrategyLayer: React.FC = () => {
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const { enterCity, startBattle } = useGame();
  
  // Player State on Map
  const [playerPos, setPlayerPos] = useState(new Vector2(30, 25)); // Start near Xin Ye
  const [currentPath, setCurrentPath] = useState<Vector2[]>([]);
  const moveTimerRef = useRef(0);

  // Enemies
  const [enemies, setEnemies] = useState<StrategyEnemy[]>([]);
  const enemyUpdateTimerRef = useRef(0);

  // Initialize Enemies
  useEffect(() => {
    const initialEnemies: StrategyEnemy[] = [];
    const enemyTypes = [
      { name: 'Bandits', faction: 'other', type: 'infantry', baseTroops: 30, diff: 1 },
      { name: 'Rebels', faction: 'other', type: 'infantry', baseTroops: 50, diff: 2 },
      { name: 'Wei Patrol', faction: 'wei', type: 'cavalry', baseTroops: 80, diff: 3 },
      { name: 'Wu Raiders', faction: 'wu', type: 'archer', baseTroops: 60, diff: 2 }
    ];

    for (let i = 0; i < 8; i++) {
      let ex, ey;
      do {
        ex = Math.floor(Math.random() * WORLD_WIDTH);
        ey = Math.floor(Math.random() * WORLD_HEIGHT);
      } while (!gridMap.tiles[ey][ex].walkable);

      const template = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];

      initialEnemies.push({
        id: `enemy_${i}`,
        name: template.name,
        pos: new Vector2(ex, ey),
        currentPath: [],
        lastMoveTime: 0,
        troopCount: template.baseTroops + Math.floor(Math.random() * 20),
        troopType: template.type as TroopType,
        faction: template.faction as Faction,
        difficulty: template.diff
      });
    }
    setEnemies(initialEnemies);
  }, []);

  // Initialize Phaser Game
  useEffect(() => {
      if (!gameContainerRef.current) return;

      // Callbacks for Scene
      const onMoveTo = (x: number, y: number) => {
          // Pathfind
          // Calculate path here using the Ref value of playerPos.
          
          const currentP = playerPosRef.current;
          const path = gridMap.findPath(currentP, new Vector2(x, y));
          if (path.length > 0) {
              setCurrentPath(path);
              // Update Scene Visuals
              const scene = gameRef.current?.scene.getScene('StrategyScene') as StrategyScene;
              if (scene) {
                  scene.setPath(path);
              }
          }
      };

      const onEnterCity = (cityId: string) => {
          enterCity(cityId);
      };

      const onBattle = (_enemyId: string) => {
          // handled in update loop for now
      };

      const config: Phaser.Types.Core.GameConfig = {
          type: Phaser.AUTO,
          parent: gameContainerRef.current,
          width: window.innerWidth,
          height: window.innerHeight,
          backgroundColor: '#000000',
          scale: {
            mode: Phaser.Scale.RESIZE,
            autoCenter: Phaser.Scale.CENTER_BOTH
          },
          scene: [StrategyScene],
          physics: {
              default: 'arcade',
              arcade: {
                  gravity: { x: 0, y: 0 }
              }
          }
      };

      const game = new Phaser.Game(config);
      gameRef.current = game;

      // Pass initial data
      game.events.once('ready', () => {
          // Manually start the scene with data to ensure init is called properly
          // Note: StrategyScene is in the config, so it might have auto-started without data.
          // We restart it with data.
          game.scene.start('StrategyScene', {
              gridMap,
              playerPos,
              enemies,
              onMoveTo,
              onEnterCity,
              onBattle
          });
      });

      return () => {
          game.destroy(true);
          gameRef.current = null;
      };
  }, []); // Run once

  // Refs for State Access inside Phaser callbacks/Loop
  const playerPosRef = useRef(playerPos);
  const enemiesRef = useRef(enemies);
  const currentPathRef = useRef(currentPath);

  useEffect(() => {
      playerPosRef.current = playerPos;
      enemiesRef.current = enemies;
      currentPathRef.current = currentPath;
      
      // Sync with Phaser
      if (gameRef.current) {
          const scene = gameRef.current.scene.getScene('StrategyScene') as StrategyScene;
          if (scene && scene.sys.settings.active) {
              scene.updateData({
                  playerPos,
                  enemies
              });
          }
      }
  }, [playerPos, enemies, currentPath]);

  // Game Loop Logic (Movement & AI)
  // We keep the logic in React for now to maintain state consistency
  useEffect(() => {
    const interval = setInterval(() => {
        updateGameLogic();
    }, 1000 / 60); // 60 FPS

    return () => clearInterval(interval);
  }, []);

  const updateGameLogic = () => {
      // Player Movement
      let pPos = playerPosRef.current;
      let path = currentPathRef.current;
      
      if (path.length > 0) {
          moveTimerRef.current++;
          if (moveTimerRef.current > 10) { // Slower move on map
              const next = path[0];
              setPlayerPos(next);
              pPos = next; // Local update for subsequent checks

              // Check City Arrival
              const city = citiesData.find(c => c.x === next.x && c.y === next.y);
              if (city && path.length === 1) {
                  console.log("Arrived at city:", city.name);
              }

              const newPath = path.slice(1);
              setCurrentPath(newPath);
              moveTimerRef.current = 0;
              
              // Update Scene Path
               const scene = gameRef.current?.scene.getScene('StrategyScene') as StrategyScene;
               if (scene) scene.setPath(newPath);
          }
      }

      // Enemy Logic
      enemyUpdateTimerRef.current++;
      if (enemyUpdateTimerRef.current > 30) {
          const currentEnemies = enemiesRef.current;
          let enemiesChanged = false;

          const newEnemies = currentEnemies.map(enemy => {
             // ... Existing Enemy Logic ...
             const dist = Math.abs(enemy.pos.x - pPos.x) + Math.abs(enemy.pos.y - pPos.y);
             
             if (enemy.pos.x === pPos.x && enemy.pos.y === pPos.y) {
                 // Encounter
                 // We need to trigger this safely
                 // Since this is in interval, we can call startBattle directly?
                 // Be careful of state updates in loop.
                 // Ideally we should use a flag or effect.
                 // For now, let's just log and maybe break.
                 // NOTE: startBattle causes layer switch, which unmounts this.
                 // So we need to ensure we don't update state after.
                 return enemy;
             }
             
             // ... (Copy existing AI logic roughly) ...
             let newPath = enemy.currentPath;
             if (dist < 10) {
                 if (Math.random() < 0.2 || newPath.length === 0) {
                     newPath = gridMap.findPath(enemy.pos, pPos);
                     if(newPath.length > 0) newPath.shift();
                 }
             } else {
                 if (newPath.length === 0 && Math.random() < 0.05) {
                    const rx = Math.floor(enemy.pos.x + (Math.random() * 10 - 5));
                    const ry = Math.floor(enemy.pos.y + (Math.random() * 10 - 5));
                    if (rx >= 0 && rx < WORLD_WIDTH && ry >= 0 && ry < WORLD_HEIGHT && gridMap.tiles[ry][rx].walkable) {
                         newPath = gridMap.findPath(enemy.pos, new Vector2(rx, ry));
                         if(newPath.length > 0) newPath.shift();
                    }
                 }
             }
             
             let newPos = enemy.pos;
             if (newPath.length > 0) {
                 newPos = newPath[0];
                 newPath = newPath.slice(1);
             }
             
             if (newPos.x !== enemy.pos.x || newPos.y !== enemy.pos.y) enemiesChanged = true;

             return { ...enemy, pos: newPos, currentPath: newPath };
          });

          if (enemiesChanged) {
              setEnemies(newEnemies);
              
              // Check Encounters after move
              newEnemies.forEach(enemy => {
                  if (enemy.pos.x === pPos.x && enemy.pos.y === pPos.y) {
                      startBattle(enemy.id, {
                          enemyId: enemy.id,
                          enemyName: enemy.name,
                          enemyFaction: enemy.faction,
                          enemyTroopCount: enemy.troopCount,
                          enemyTroopType: enemy.troopType,
                          difficulty: enemy.difficulty
                      });
                  }
              });
          }
          enemyUpdateTimerRef.current = 0;
      }
  };

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative' }}>
      <div ref={gameContainerRef} style={{ width: '100%', height: '100%' }} />
      
      <div className="strategy-ui" style={{ position: 'absolute', top: 20, left: 20, pointerEvents: 'none' }}>
        <h2 style={{ color: 'white', textShadow: '2px 2px 0 #000' }}>Strategy Map (Phaser)</h2>
        <p style={{ color: '#EEE', textShadow: '1px 1px 0 #000' }}>
            Pos: {playerPos.x}, {playerPos.y} <br/>
            WASD/Arrow Keys to Pan Camera | Click to Move
        </p>
      </div>
    </div>
  );
};

export default StrategyLayer;
