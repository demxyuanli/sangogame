export type SkillType = 'damage' | 'heal' | 'buff' | 'debuff';
export type SkillTarget = 'self' | 'enemy' | 'ally' | 'area';

export interface Skill {
  id: string;
  name: string;
  description: string;
  type: SkillType;
  target: SkillTarget;
  cooldown: number; // in seconds
  range: number;
  radius?: number; // for AOE
  damageMultiplier?: number; // Base damage multiplier
  value?: number; // Flat value for heal/buff
  duration?: number; // For buffs/debuffs
  cost?: number; // MP cost (if we add MP later)
  icon?: string; // Placeholder for icon
  color: string; // Visual color
}

export const SKILLS_DATA: Record<string, Skill> = {
  'dragon_strike': {
    id: 'dragon_strike',
    name: 'Dragon Strike',
    description: 'A powerful slash that damages enemies in a wide arc.',
    type: 'damage',
    target: 'area',
    cooldown: 8,
    range: 60,
    radius: 100,
    damageMultiplier: 2.5,
    color: '#00FF00' // Green (Guan Yu)
  },
  'tiger_roar': {
    id: 'tiger_roar',
    name: 'Tiger Roar',
    description: 'Terrifies nearby enemies, stunning them.',
    type: 'debuff',
    target: 'area',
    cooldown: 12,
    range: 0,
    radius: 150,
    duration: 3,
    color: '#000000' // Black (Zhang Fei)
  },
  'benevolence': {
    id: 'benevolence',
    name: 'Benevolence',
    description: 'Heals nearby allies and boosts morale.',
    type: 'heal',
    target: 'area',
    cooldown: 15,
    range: 0,
    radius: 200,
    value: 150,
    color: '#FFFFFF' // White (Liu Bei)
  },
  'ambition': {
    id: 'ambition',
    name: 'Heroic Ambition',
    description: 'Increases speed and attack of all nearby allies.',
    type: 'buff',
    target: 'area',
    cooldown: 20,
    range: 0,
    radius: 300,
    value: 1.5, // 50% boost
    duration: 10,
    color: '#800080' // Purple (Cao Cao)
  },
  'fire_arrow': {
    id: 'fire_arrow',
    name: 'Fire Arrow',
    description: 'Shoots a flaming arrow that deals damage over time.',
    type: 'damage',
    target: 'enemy',
    cooldown: 5,
    range: 200,
    damageMultiplier: 1.5,
    color: '#FF4500' // Orange
  },
  'charge': {
    id: 'charge',
    name: 'Cavalry Charge',
    description: 'Rush forward dealing damage and knocking back enemies.',
    type: 'damage',
    target: 'enemy',
    cooldown: 10,
    range: 100,
    damageMultiplier: 2.0,
    color: '#FFFF00' // Yellow
  }
};
