import React, { useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import generalsData from '../data/generals.json';
import weaponsData from '../data/weapons.json';
import { Vector2 } from '../utils/AI';
import { ParticleSystem, FloatingTextSystem } from '../utils/Visuals';
import { generateBattleMap, BATTLE_MAP_WIDTH, BATTLE_MAP_HEIGHT, Obstacle, Treasure, BattleMap, TILE_SIZE } from '../utils/BattleUtils';
import { drawPixelArt, getCharacterArt, PixelGrid, getTerrainArt, getSkillArt } from '../utils/PixelArt';
import { SKILLS_DATA } from '../data/skills';

import { TroopType, Faction } from '../types';

// Troop Configuration
const TROOP_STATS: Record<TroopType | 'general', {
  hp: number;
  maxSpeed: number;
  maxForce: number;
  attackRange: number;
  damage: number;
  defense: number;
}> = {
  general: { hp: 1000, maxSpeed: 2.5, maxForce: 0.1, attackRange: 40, damage: 20, defense: 10 },
  infantry: { hp: 100, maxSpeed: 1.5, maxForce: 0.1, attackRange: 30, damage: 10, defense: 5 },
  cavalry: { hp: 80, maxSpeed: 3.0, maxForce: 0.05, attackRange: 30, damage: 15, defense: 3 },
  archer: { hp: 60, maxSpeed: 1.2, maxForce: 0.1, attackRange: 150, damage: 8, defense: 1 }
};

// Enhanced Entity with Physics/Boids
class BattleEntity {
  id: string;
  name: string;
  type: TroopType | 'general';
  faction: Faction | 'player' | 'enemy';
  pos: Vector2;
  vel: Vector2;
  acc: Vector2;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  maxSpeed: number;
  maxForce: number;
  damage: number;
  attackRange: number;
  defense: number;
  
  // Stats
  strengthMultiplier: number = 1.0;
  
  // Skills
  skills: string[] = [];
  cooldowns: Record<string, number> = {}; // timestamp when ready

  // Weapon State
  weaponId?: string;
  weaponAngle: number = 0;
  weaponLastFire: number = 0;
  lastAttackTime: number = 0;

  // Visuals
  art: PixelGrid;

  constructor(data: Partial<BattleEntity>) {
    this.id = data.id || Math.random().toString();
    this.name = data.name || 'Soldier';
    this.type = data.type || 'infantry';
    this.faction = data.faction || 'enemy';
    this.pos = data.pos || new Vector2(0, 0);
    this.vel = data.vel || new Vector2(0, 0);
    this.acc = new Vector2(0, 0);
    
    // Apply Stats from Config if not overridden
    const stats = TROOP_STATS[this.type] || TROOP_STATS.infantry;
    
    this.hp = data.hp || stats.hp;
    this.maxHp = data.maxHp || stats.hp;
    this.mp = data.mp || 100;
    this.maxMp = data.maxMp || 100;
    this.maxSpeed = data.maxSpeed || stats.maxSpeed;
    this.maxForce = data.maxForce || stats.maxForce;
    this.damage = data.damage || stats.damage;
    this.attackRange = data.attackRange || stats.attackRange;
    this.defense = data.defense || stats.defense;
    this.skills = data.skills || [];

    this.weaponId = data.weaponId;
    this.art = getCharacterArt(this.name, this.faction, this.type === 'general' ? 'general' : this.type);
  }

  applyForce(force: Vector2) {
    this.acc = this.acc.add(force);
  }

  update() {
    this.vel = this.vel.add(this.acc);
    this.vel = this.vel.limit(this.maxSpeed);
    this.pos = this.pos.add(this.vel);
    this.acc = new Vector2(0, 0); // Reset acceleration
    
    // Clamp to map boundaries
    if (this.pos.x < 0) this.pos.x = 0;
    if (this.pos.x > BATTLE_MAP_WIDTH) this.pos.x = BATTLE_MAP_WIDTH;
    if (this.pos.y < 0) this.pos.y = 0;
    if (this.pos.y > BATTLE_MAP_HEIGHT) this.pos.y = BATTLE_MAP_HEIGHT;
  }
}

// Helper for standard distance
const getDistance = (p1: Vector2, p2: Vector2): number => {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
};

// Helper for vector (direction from p1 to p2)
const getVector = (from: Vector2, to: Vector2): Vector2 => {
  return new Vector2(to.x - from.x, to.y - from.y);
};

const calculateDamage = (attacker: BattleEntity, defender: BattleEntity, skillMultiplier: number = 1.0): { damage: number, isCrit: boolean, isTypeAdvantage: boolean } => {
  let baseDamage = attacker.damage * (attacker.strengthMultiplier || 1) * skillMultiplier;
  
  // Defense Mitigation: Damage = Base * 100 / (100 + Defense)
  const defense = defender.defense || 0;
  let damage = baseDamage * (100 / (100 + defense));

  // Type Advantage
  // Cavalry > Archer > Infantry > Cavalry
  let isTypeAdvantage = false;
  
  if (attacker.type === 'cavalry' && defender.type === 'archer') { damage *= 1.5; isTypeAdvantage = true; }
  else if (attacker.type === 'archer' && defender.type === 'infantry') { damage *= 1.5; isTypeAdvantage = true; }
  else if (attacker.type === 'infantry' && defender.type === 'cavalry') { damage *= 1.5; isTypeAdvantage = true; }

  // Random Variance (+/- 10%)
  damage *= 0.9 + Math.random() * 0.2;

  // Critical Hit (5% base + 1% per 10 excess str?)
  // Simplified: 10% chance
  let isCrit = false;
  if (Math.random() < 0.1) {
    damage *= 1.5;
    isCrit = true;
  }

  return { damage: Math.max(1, Math.round(damage)), isCrit, isTypeAdvantage };
};

const BattleLayer: React.FC = () => {
  const { switchLayer, gameState } = useGame();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Refs for loop
  const entitiesRef = useRef<BattleEntity[]>([]);
  const cameraPosRef = useRef(new Vector2(0, 0));
  const obstaclesRef = useRef<Obstacle[]>([]);
  const treasuresRef = useRef<Treasure[]>([]);
  const mapRef = useRef<BattleMap | null>(null);
  const skillEffectsRef = useRef<{ x: number, y: number, type: string, life: number }[]>([]);
  
  const particlesRef = useRef(new ParticleSystem());
  const floatingTextsRef = useRef(new FloatingTextSystem());
  const lastTimeRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const animFrameId = useRef<number>(0);
  
  useEffect(() => {
    // Initialization
    const entities: BattleEntity[] = [];

    // Generate Map Content
    const map = generateBattleMap(50, 20);
    mapRef.current = map;
    obstaclesRef.current = map.obstacles;
    treasuresRef.current = map.treasures;

    // Player General
    const pGen = generalsData.find(g => g.faction === 'shu') || generalsData[0];
    entities.push(new BattleEntity({
      id: 'player_gen',
      name: pGen.name,
      type: 'general',
      faction: 'player',
      pos: new Vector2(BATTLE_MAP_WIDTH / 2, BATTLE_MAP_HEIGHT / 2),
      hp: 1000, maxHp: 1000,
      weaponId: pGen.equipment.weapon,
      skills: pGen.skills
    }));

    // Player Soldiers
    for (let i = 0; i < 20; i++) {
      // Mixed Troops for Player for testing
      const types: TroopType[] = ['infantry', 'infantry', 'cavalry', 'archer'];
      const type = types[i % types.length];
      
      entities.push(new BattleEntity({
        id: `p_soldier_${i}`,
        type: type,
        faction: 'player',
        pos: new Vector2(BATTLE_MAP_WIDTH / 2 + Math.random() * 100 - 50, BATTLE_MAP_HEIGHT / 2 + Math.random() * 100 - 50),
      }));
    }

    // Enemy General (Spawn away but wrapped distance matters)
    const battleConfig = gameState.battleConfig;
    
    // Default Enemy General if no config
    let eGen = generalsData.find(g => g.faction === 'wei') || generalsData[1];
    
    // If config has enemyGeneralId, try to find it
    if (battleConfig?.enemyGeneralId) {
        const foundGen = generalsData.find(g => g.id === battleConfig.enemyGeneralId);
        if (foundGen) eGen = foundGen;
    }

    entities.push(new BattleEntity({
      id: 'enemy_gen',
      name: battleConfig?.enemyName || eGen.name,
      type: 'general',
      faction: 'enemy',
      pos: new Vector2(BATTLE_MAP_WIDTH / 2 + 500, BATTLE_MAP_HEIGHT / 2),
      hp: 1000 * (battleConfig?.difficulty || 1), 
      maxHp: 1000 * (battleConfig?.difficulty || 1),
      weaponId: eGen.equipment.weapon,
      skills: eGen.skills
    }));

    // Enemy Soldiers
    const enemyTroopCount = battleConfig?.enemyTroopCount || 30;
    const enemyTroopType = battleConfig?.enemyTroopType || 'infantry';

    for (let i = 0; i < enemyTroopCount; i++) {
      entities.push(new BattleEntity({
        id: `e_soldier_${i}`,
        type: enemyTroopType,
        faction: 'enemy',
        pos: new Vector2(BATTLE_MAP_WIDTH / 2 + 500 + Math.random() * 100 - 50, BATTLE_MAP_HEIGHT / 2 + Math.random() * 100 - 50),
      }));
    }

    entitiesRef.current = entities;

    // Initialize Camera to center on player
    if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
        cameraPosRef.current = new Vector2(
            BATTLE_MAP_WIDTH / 2 - canvasRef.current.width / 2,
            BATTLE_MAP_HEIGHT / 2 - canvasRef.current.height / 2
        );
    }

    // Listeners
    const handleKeyDown = (e: KeyboardEvent) => keysRef.current[e.code] = true;
    const handleKeyUp = (e: KeyboardEvent) => keysRef.current[e.code] = false;
    
    const handleResize = () => {
        if (canvasRef.current) {
            canvasRef.current.width = window.innerWidth;
            canvasRef.current.height = window.innerHeight;
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('resize', handleResize);

    // Loop
    const loop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const dt = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      update(dt);
      render();
      animFrameId.current = requestAnimationFrame(loop);
    };
    animFrameId.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, []);

  const useSkill = (user: BattleEntity, skillId: string, entities: BattleEntity[]) => {
    const skill = SKILLS_DATA[skillId];
    if (!skill) return;

    const now = Date.now();
    const cooldownEnd = user.cooldowns[skillId] || 0;
    
    if (now < cooldownEnd) return; // On Cooldown
    if (user.mp < (skill.cost || 0)) return; // Not enough MP

    // Check Range/Targets first for AI
    let hasTarget = false;
    let targetEntity: BattleEntity | null = null;
    
    if (skill.target === 'area') {
         // Always use area skills if enemies are close enough
         const enemies = entities.filter(e => e.faction !== user.faction);
         for (const e of enemies) {
             if (getDistance(user.pos, e.pos) < (skill.radius || 100)) {
                 hasTarget = true;
                 break;
             }
         }
    } else if (skill.target === 'enemy') {
         // Need single target
         const enemies = entities.filter(e => e.faction !== user.faction);
         for (const e of enemies) {
             if (getDistance(user.pos, e.pos) < skill.range) {
                 hasTarget = true;
                 targetEntity = e;
                 break; // Found one
             }
         }
    } else if (skill.target === 'self' || skill.target === 'ally') {
        hasTarget = true; // Always usable
    }
    
    if (!hasTarget) return;

    // Execute Skill
    user.cooldowns[skillId] = now + skill.cooldown * 1000;
    user.mp -= (skill.cost || 0);
    
    // Visuals
    floatingTextsRef.current.add(user.pos.x, user.pos.y - 50, skill.name, skill.color);
    
    // Effect
    if (skill.target === 'area') {
        // AOE
        const targets = entities.filter(e => {
            if (skill.type === 'damage' || skill.type === 'debuff') return e.faction !== user.faction;
            if (skill.type === 'heal' || skill.type === 'buff') return e.faction === user.faction;
            return false;
        });

        targets.forEach(t => {
            const dist = getDistance(user.pos, t.pos);
            if (dist <= (skill.radius || 100)) {
                if (skill.type === 'damage') {
                    const { damage, isCrit, isTypeAdvantage } = calculateDamage(user, t, skill.damageMultiplier || 1);
                    t.hp -= damage;
                    particlesRef.current.emit(t.pos.x, t.pos.y, skill.color, 5);
                    let text = `-${damage}`;
                    if (isCrit) text += '!';
                    if (isTypeAdvantage) text += ' ^';
                    floatingTextsRef.current.add(t.pos.x, t.pos.y - 30, text, skill.color);
                } else if (skill.type === 'heal') {
                    t.hp = Math.min(t.maxHp, t.hp + (skill.value || 0));
                    floatingTextsRef.current.add(t.pos.x, t.pos.y - 30, `+${skill.value}`, '#00FF00');
                    particlesRef.current.emit(t.pos.x, t.pos.y, '#00FF00', 3);
                } else if (skill.type === 'buff') {
                     t.strengthMultiplier += (skill.value || 0.1); 
                     floatingTextsRef.current.add(t.pos.x, t.pos.y - 30, `Buff!`, skill.color);
                } else if (skill.type === 'debuff') {
                    const push = getVector(user.pos, t.pos).normalize().mul(10);
                    t.applyForce(push);
                    floatingTextsRef.current.add(t.pos.x, t.pos.y - 30, `Fear!`, skill.color);
                }
            }
        });
        
        // AOE Visual Ring
        for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 * i) / 20;
            const rx = user.pos.x + Math.cos(angle) * (skill.radius || 100);
            const ry = user.pos.y + Math.sin(angle) * (skill.radius || 100);
            particlesRef.current.emit(rx, ry, skill.color, 1);
        }
        
        // Pixel Art Effect
        skillEffectsRef.current.push({
            x: user.pos.x,
            y: user.pos.y,
            type: skill.type === 'heal' ? 'heal' : skill.type === 'buff' ? 'buff' : 'fire',
            life: 1.0
        });

    } else if (skill.target === 'self') {
        // Buff self
        if (skill.type === 'heal') {
            user.hp = Math.min(user.maxHp, user.hp + (skill.value || 0));
            floatingTextsRef.current.add(user.pos.x, user.pos.y - 30, `+${skill.value}`, '#00FF00');
            skillEffectsRef.current.push({ x: user.pos.x, y: user.pos.y, type: 'heal', life: 1.0 });
        } else if (skill.type === 'buff') {
            user.strengthMultiplier += (skill.value || 0.1);
            floatingTextsRef.current.add(user.pos.x, user.pos.y - 30, `Buff!`, skill.color);
            skillEffectsRef.current.push({ x: user.pos.x, y: user.pos.y, type: 'buff', life: 1.0 });
        }
    } else if (skill.target === 'enemy' && targetEntity) {
        // Single Target
        const t = targetEntity;
        if (skill.type === 'damage') {
             const { damage, isCrit, isTypeAdvantage } = calculateDamage(user, t, skill.damageMultiplier || 1);
             t.hp -= damage;
             particlesRef.current.emit(t.pos.x, t.pos.y, skill.color, 5);
             
             // Projectile visual (simplified line)
             const steps = 10;
             for(let i=0; i<=steps; i++) {
                 const lx = user.pos.x + (t.pos.x - user.pos.x) * (i/steps);
                 const ly = user.pos.y + (t.pos.y - user.pos.y) * (i/steps);
                 particlesRef.current.emit(lx, ly, skill.color, 1);
             }

             let text = `-${damage}`;
             if (isCrit) text += '!';
             if (isTypeAdvantage) text += ' ^';
             floatingTextsRef.current.add(t.pos.x, t.pos.y - 30, text, skill.color);
             
             skillEffectsRef.current.push({ x: t.pos.x, y: t.pos.y, type: 'fire', life: 0.5 });
        }
    }
  };

  const update = (dt: number) => {
    const entities = entitiesRef.current;
    const player = entities.find(e => e.id === 'player_gen');

    // MP Regen
    entities.forEach(e => {
        if (e.mp < e.maxMp) {
            e.mp = Math.min(e.maxMp, e.mp + 2 * dt); // 2 MP per sec
        }
    });
    
    // 1. Player Input
    if (player) {
      let move = new Vector2(0, 0);
      if (keysRef.current['KeyW'] || keysRef.current['ArrowUp']) move.y -= 1;
      if (keysRef.current['KeyS'] || keysRef.current['ArrowDown']) move.y += 1;
      if (keysRef.current['KeyA'] || keysRef.current['ArrowLeft']) move.x -= 1;
      if (keysRef.current['KeyD'] || keysRef.current['ArrowRight']) move.x += 1;
      
      if (move.mag() > 0) {
        move = move.normalize().mul(player.maxSpeed);
        player.vel = move;
      } else {
        player.vel = new Vector2(0, 0);
      }
      player.pos = player.pos.add(player.vel);
      
      // Manual Wrap for Player (Update handles it, but verify here if needed)
      // Done in Entity.update()
      
      // Skill Input (1, 2, 3)
      player.skills.forEach((skillId, index) => {
        const key = (index + 1).toString(); // "1", "2", "3"
        if (keysRef.current[`Digit${key}`]) {
             useSkill(player, skillId, entities);
        }
      });
    } else {
        // AI Logic for Enemy General
        const general = entities.find(e => e.type === 'general' && e.faction !== 'player');
        if (general) {
            // Simple AI: Use random skill if available and in range
            general.skills.forEach(skillId => {
                // Check chance to use skill (don't spam instantly)
                if (Math.random() < 0.02) { 
                    useSkill(general, skillId, entities);
                }
            });
        }
    }

    // Apply Terrain Drag
    if (mapRef.current) {
        entities.forEach(entity => {
            const gx = Math.floor(entity.pos.x / TILE_SIZE);
            const gy = Math.floor(entity.pos.y / TILE_SIZE);
            
            // Boundary Check
            if (gy >= 0 && gy < mapRef.current!.tiles.length && gx >= 0 && gx < mapRef.current!.tiles[0].length) {
                const tile = mapRef.current!.tiles[gy][gx];
                const cost = tile.cost;
                
                // Slow down
                if (cost > 1) {
                    entity.vel = entity.vel.div(cost);
                }
                
                // Blocked? (Bounce or Slide)
                if (!tile.walkable) {
                    // Simple bounce back
                    entity.pos = entity.pos.sub(entity.vel.mul(2));
                    entity.vel = entity.vel.mul(-0.5);
                }
            }
        });
    }

    // 2. AI & Boids
    entities.forEach(entity => {
      if (entity.id === 'player_gen') {
        entity.update(); // Just update pos/wrap
        return; 
      }

      // Targets (Using Torus Distance)
      const enemies = entities.filter(e => e.faction !== entity.faction);
      let target: BattleEntity | null = null;
      let minDist = Infinity;
      
      for (const e of enemies) {
        const d = getDistance(entity.pos, e.pos);
        if (d < minDist) {
          minDist = d;
          target = e;
        }
      }

      // Forces
      let force = new Vector2(0, 0);

      // Attack Range Check
      const attackRange = entity.attackRange || 30;

      if (target && minDist < 400) {
        // If within attack range, stop and attack (or kite if archer?)
        // Simple logic:
        // - Melee: Seek until close (< 30)
        // - Ranged: Seek until range (< 150), then stop or flee if too close

        let desiredDist = 0;
        if (entity.type === 'archer') desiredDist = 120; // Kite distance
        else desiredDist = 20; // Melee distance

        if (minDist > desiredDist + 10) {
            // Seek
            const toTarget = getVector(entity.pos, target.pos).normalize().mul(entity.maxSpeed);
            const steer = toTarget.sub(entity.vel).limit(entity.maxForce);
            force = force.add(steer.mul(2.0));
        } else if (entity.type === 'archer' && minDist < desiredDist - 20) {
            // Flee / Kite
            const toTarget = getVector(entity.pos, target.pos).normalize().mul(entity.maxSpeed);
            const steer = toTarget.mul(-1).sub(entity.vel).limit(entity.maxForce);
            force = force.add(steer.mul(1.5));
        } else {
            // Stop to attack
            const steer = entity.vel.mul(-1).limit(entity.maxForce);
            force = force.add(steer.mul(2.0));
        }
        
        // Attack Logic
        if (minDist <= attackRange) {
           const now = Date.now();
           if (now - entity.lastAttackTime > 1000) { // 1 sec cooldown
             if (Math.random() < 0.3) { // 30% hit chance per second check? Better: use cooldown
                entity.lastAttackTime = now;
                const { damage, isCrit, isTypeAdvantage } = calculateDamage(entity, target);
                target.hp -= damage;
                
                // Visuals
                if (entity.type === 'archer') {
                    // Arrow visual (line)
                    particlesRef.current.emit(target.pos.x, target.pos.y, '#FFFFFF', 1); // Hit
                } else {
                    particlesRef.current.emit(target.pos.x, target.pos.y, '#FF0000', 3); // Blood
                }
                
                let text = `-${damage}`;
                if (isCrit) text += '!';
                if (isTypeAdvantage) text += ' ^';
                
                floatingTextsRef.current.add(target.pos.x, target.pos.y - 20, text, isCrit ? '#FFD700' : '#FF0000');
                
                // Push (Only melee)
                if (entity.type !== 'archer') {
                    const push = getVector(entity.pos, target.pos).normalize().mul(5);
                    target.applyForce(push);
                }
             }
           }
        }
      } else {
        // Follow leader
         if (entity.faction === 'player' && player) {
           const toLeader = getVector(entity.pos, player.pos);
           if (toLeader.mag() > 100) {
             const steer = toLeader.normalize().mul(entity.maxSpeed).sub(entity.vel).limit(entity.maxForce);
             force = force.add(steer);
           }
         }
      }
      
      // Avoid Obstacles
      obstaclesRef.current.forEach(obs => {
        const toObs = getVector(entity.pos, new Vector2(obs.x, obs.y));
        const dist = toObs.mag();
        if (dist < obs.radius + 20) {
          const flee = toObs.normalize().mul(-1).mul(entity.maxSpeed); // Flee
          force = force.add(flee.sub(entity.vel).limit(entity.maxForce * 2));
        }
      });

      entity.applyForce(force);
      entity.update();
    });
    
    // 3. Collision with Treasures (Player Only)
    if (player) {
      for (let i = treasuresRef.current.length - 1; i >= 0; i--) {
        const t = treasuresRef.current[i];
        const d = getDistance(player.pos, new Vector2(t.x, t.y));
        if (d < 40) { // Pickup radius
          // Apply Effect
          floatingTextsRef.current.add(player.pos.x, player.pos.y - 40, `${t.name}!`, '#FFD700');
          if (t.type === 'hp') {
            player.hp = Math.min(player.hp + t.value, player.maxHp);
            floatingTextsRef.current.add(player.pos.x, player.pos.y - 60, `+${t.value} HP`, '#00FF00');
          } else if (t.type === 'strength') {
            player.strengthMultiplier += 0.2; // Add 20%
            floatingTextsRef.current.add(player.pos.x, player.pos.y - 60, `Str UP!`, '#FF4500');
          } else if (t.type === 'weapon') {
             // Switch weapon (random from list or fixed logic)
             // simplified: just buff range or speed
             floatingTextsRef.current.add(player.pos.x, player.pos.y - 60, `Weapon Upgraded!`, '#00FFFF');
          }
          
          treasuresRef.current.splice(i, 1);
        }
      }
    }

    // 4. Weapons (Generals)
    const now = Date.now();
    entities.forEach(entity => {
      if (entity.weaponId) {
        const weapon = weaponsData.find(w => w.id === entity.weaponId);
        if (weapon) {
          entity.weaponAngle += (weapon.orbitSpeed * dt * Math.PI) / 180;
          
          if (now - entity.weaponLastFire > weapon.fireInterval) {
            const orbitRadius = 40;
            const wx = entity.pos.x + Math.cos(entity.weaponAngle) * orbitRadius;
            const wy = entity.pos.y + Math.sin(entity.weaponAngle) * orbitRadius;
            const weaponPos = new Vector2(wx, wy);

            const enemies = entities.filter(e => e.faction !== entity.faction);
            let hit = false;
            for (const e of enemies) {
              const d = getDistance(weaponPos, e.pos);
              if (d < weapon.aoeRadius) {
                const dmg = weapon.damage * (entity.strengthMultiplier || 1);
                e.hp -= dmg;
                particlesRef.current.emit(e.pos.x, e.pos.y, '#FFA500', 5);
                floatingTextsRef.current.add(e.pos.x, e.pos.y - 30, `-${Math.round(dmg)}`, '#FFA500');
                hit = true;
              }
            }
            if (hit) entity.weaponLastFire = now;
          }
        }
      }
    });

    // 5. Cleanup
    for (let i = entities.length - 1; i >= 0; i--) {
      if (entities[i].hp <= 0) {
        particlesRef.current.emit(entities[i].pos.x, entities[i].pos.y, '#000000', 10);
        entities.splice(i, 1);
      }
    }

    particlesRef.current.update(dt);
    floatingTextsRef.current.update(dt);

    // Update Skill Effects
    for (let i = skillEffectsRef.current.length - 1; i >= 0; i--) {
        skillEffectsRef.current[i].life -= dt * 2; // Fade out
        if (skillEffectsRef.current[i].life <= 0) {
            skillEffectsRef.current.splice(i, 1);
        }
    }

    // Win/Loss
    if (!entities.find(e => e.id === 'player_gen')) {
      alert('Defeat!');
      switchLayer('strategy');
    } else if (!entities.find(e => e.faction === 'enemy')) {
      alert('Victory!');
      switchLayer('strategy');
    }
  };

  const render = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    
    const player = entitiesRef.current.find(e => e.id === 'player_gen');
    if (!player) {
        ctx.restore();
        return;
    }

    // Camera Logic: Deadzone + Smooth Follow + Clamp
    const screenW = canvas.width;
    const screenH = canvas.height;
    
    // Current Camera Position
    const camX = cameraPosRef.current.x;
    const camY = cameraPosRef.current.y;
    const camCenterX = camX + screenW / 2;
    const camCenterY = camY + screenH / 2;
    
    // Distance from center
    const dx = player.pos.x - camCenterX;
    const dy = player.pos.y - camCenterY;
    
    // Deadzone Size (e.g., 20% of screen)
    const deadzoneX = screenW * 0.15;
    const deadzoneY = screenH * 0.15;
    
    let targetCamX = camX;
    let targetCamY = camY;
    
    if (dx > deadzoneX) targetCamX += (dx - deadzoneX);
    if (dx < -deadzoneX) targetCamX += (dx + deadzoneX);
    if (dy > deadzoneY) targetCamY += (dy - deadzoneY);
    if (dy < -deadzoneY) targetCamY += (dy + deadzoneY);
    
    // Smooth Lerp
    cameraPosRef.current.x += (targetCamX - cameraPosRef.current.x) * 0.1;
    cameraPosRef.current.y += (targetCamY - cameraPosRef.current.y) * 0.1;
    
    // Clamp to Map Bounds
    const maxCamX = Math.max(0, BATTLE_MAP_WIDTH - screenW);
    const maxCamY = Math.max(0, BATTLE_MAP_HEIGHT - screenH);
    
    cameraPosRef.current.x = Math.max(0, Math.min(cameraPosRef.current.x, maxCamX));
    cameraPosRef.current.y = Math.max(0, Math.min(cameraPosRef.current.y, maxCamY));
    
    const cx = Math.floor(cameraPosRef.current.x);
    const cy = Math.floor(cameraPosRef.current.y);

    const drawObject = (x: number, y: number, drawFn: (dx: number, dy: number) => void) => {
        // Simple translation
        const sx = x - cx;
        const sy = y - cy;

        // Only draw if on screen (with margin)
        if (sx > -100 && sx < screenW + 100 && sy > -100 && sy < screenH + 100) {
            drawFn(sx, sy);
        }
    };

    // Draw Map Tiles (Optimized)
    if (mapRef.current) {
        // We need to iterate tiles that are visible relative to player.
        // Or just iterate all and use drawObject (might be slow for 50x50 = 2500 tiles, but acceptable).
        // Let's optimize slightly: Iterate visible range based on player pos.
        // Actually, wrap logic makes simple range check tricky.
        // Let's just iterate all for now (2500 calls is fine for Canvas).
        
        const tiles = mapRef.current.tiles;
        for (let y = 0; y < tiles.length; y++) {
            for (let x = 0; x < tiles[y].length; x++) {
                const tile = tiles[y][x];
                drawObject(x * TILE_SIZE + TILE_SIZE/2, y * TILE_SIZE + TILE_SIZE/2, (sx, sy) => {
                    const art = getTerrainArt(tile.type);
                    drawPixelArt(ctx, art, sx, sy, TILE_SIZE + 1); // +1 to prevent gaps
                });
            }
        }
    }

    // Draw Obstacles
    obstaclesRef.current.forEach(obs => {
      drawObject(obs.x, obs.y, (sx, sy) => {
        const art = getTerrainArt(obs.type);
        drawPixelArt(ctx, art, sx, sy, 32); // Render prop
      });
    });

    // Draw Treasures
    treasuresRef.current.forEach(t => {
      drawObject(t.x, t.y, (sx, sy) => {
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(sx - 10, sy - 10, 20, 20); // Chest
        ctx.strokeStyle = '#FFF';
        ctx.strokeRect(sx - 10, sy - 10, 20, 20);
        
        ctx.fillStyle = '#FFF';
        ctx.font = '10px sans-serif';
        ctx.fillText(t.type.toUpperCase(), sx - 10, sy - 15);
      });
    });

    // Draw Entities
    [...entitiesRef.current].sort((a, b) => a.pos.y - b.pos.y).forEach(e => {
      drawObject(e.pos.x, e.pos.y, (sx, sy) => {
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 10, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Draw Pixel Art
        // Flip if moving left
        const flipX = e.vel.x < 0;
        const size = e.type === 'general' ? 48 : 32; // Generals bigger
        drawPixelArt(ctx, e.art, sx, sy, size, flipX);

        // HP Bar
        const hpPct = e.hp / e.maxHp;
        ctx.fillStyle = '#333';
        ctx.fillRect(sx - 10, sy - 20, 20, 4);
        ctx.fillStyle = hpPct > 0.5 ? '#00FF00' : '#FF0000';
        ctx.fillRect(sx - 10, sy - 20, 20 * hpPct, 4);

        // Weapon
        if (e.weaponId) {
            const orbitRadius = e.type === 'general' ? 40 : 25;
            // Need to calculate weapon visual pos based on screen pos
            const wx = sx + Math.cos(e.weaponAngle) * orbitRadius;
            const wy = sy + Math.sin(e.weaponAngle) * orbitRadius;
            
            ctx.save();
            ctx.translate(wx, wy);
            ctx.rotate(e.weaponAngle + Math.PI / 2);
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(5, 5);
            ctx.lineTo(0, 20);
            ctx.lineTo(-5, 5);
            ctx.fill();
            ctx.restore();
        }
      });
    });

    // Draw Skill Effects (Pixel Art)
    skillEffectsRef.current.forEach(effect => {
        drawObject(effect.x, effect.y, (sx, sy) => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, effect.life);
            const art = getSkillArt(effect.type);
            // Draw slightly above unit
            drawPixelArt(ctx, art, sx, sy - 30, 48); 
            ctx.restore();
        });
    });

    // Draw Visuals (Particles/Text) - simpler to just draw them in world space relative to camera or just screen space?
    // They are spawned at world coords. Need to wrap them too.
    particlesRef.current.particles.forEach(p => {
        drawObject(p.x, p.y, (sx, sy) => {
            ctx.globalAlpha = p.life / p.maxLife;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(sx, sy, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1.0;
        });
    });
    
    floatingTextsRef.current.texts.forEach(t => {
        drawObject(t.x, t.y, (sx, sy) => {
            ctx.globalAlpha = Math.max(0, t.life);
            ctx.fillStyle = t.color;
            ctx.font = 'bold 16px sans-serif';
            ctx.fillText(t.text, sx, sy);
            ctx.globalAlpha = 1.0;
        });
    });

    ctx.restore();

    // UI Overlay
    if (player) {
        // Player Stats
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(10, 10, 200, 80);
        ctx.fillStyle = '#FFF';
        ctx.font = '14px monospace';
        ctx.fillText(`HP: ${Math.round(player.hp)}/${player.maxHp}`, 20, 30);
        ctx.fillText(`Strength: ${(player.strengthMultiplier * 100).toFixed(0)}%`, 20, 50);
        ctx.fillText(`MP: ${Math.round(player.mp)}/${player.maxMp}`, 20, 70);
        ctx.fillText(`Pos: ${Math.round(player.pos.x)}, ${Math.round(player.pos.y)}`, 20, 90);

        // Skill Bar
        const skillY = canvas.height - 60;
        const skillW = 60;
        const skillH = 50;
        const gap = 10;
        const startX = (canvas.width - (player.skills.length * (skillW + gap))) / 2;
        
        player.skills.forEach((skillId, index) => {
            const skill = SKILLS_DATA[skillId];
            if (!skill) return;
            
            const x = startX + index * (skillW + gap);
            const y = skillY;
            
            // Background
            ctx.fillStyle = 'rgba(0,0,0,0.7)';
            ctx.fillRect(x, y, skillW, skillH);
            
            // Cooldown Overlay
            const now = Date.now();
            const cdEnd = player.cooldowns[skillId] || 0;
            const onCooldown = now < cdEnd;
            
            if (onCooldown) {
                const totalCd = skill.cooldown * 1000;
                const remaining = cdEnd - now;
                const pct = remaining / totalCd;
                
                ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
                ctx.fillRect(x, y + skillH * (1 - pct), skillW, skillH * pct);
                
                ctx.fillStyle = '#FFF';
                ctx.font = '12px sans-serif';
                ctx.fillText((remaining / 1000).toFixed(1), x + 15, y + 30);
            } else {
                ctx.strokeStyle = skill.color;
                ctx.lineWidth = 2;
                ctx.strokeRect(x, y, skillW, skillH);
            }
            
            // Key & Name
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText(`${index + 1}`, x + 5, y + 15);
            
            ctx.font = '10px sans-serif';
            ctx.fillText(skill.name.substring(0, 8), x + 5, y + 45);
        });
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', cursor: 'crosshair' }}>
      <canvas
        ref={canvasRef}
        width={window.innerWidth}
        height={window.innerHeight}
        style={{ display: 'block' }}
      />
    </div>
  );
};

export default BattleLayer;
