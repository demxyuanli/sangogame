export type Faction = 'wei' | 'shu' | 'wu' | 'other';
export type TroopType = 'infantry' | 'cavalry' | 'archer';
export type LayerType = 'strategy' | 'city' | 'government' | 'battle';

export interface Weapon {
  id: string;
  name: string;
  type: 'melee' | 'ranged';
  range: number;
  aoeRadius: number;
  damage: number;
  fireInterval: number;
  orbitSpeed: number;
  effectKey?: string;
}

export interface GeneralStats {
  strength: number;
  intelligence: number;
  command: number;
}

export interface Equipment {
  weapon: string;
  armor: string;
  accessory: string;
}

export interface General {
  id: string;
  name: string;
  avatar: string;
  faction: Faction;
  troopType: TroopType;
  stats: GeneralStats;
  level: number;
  skills?: string[];
  equipment: Equipment;
}

export interface CityResources {
  gold: number;
  food: number;
  population: number;
  morale: number;
  security: number;
}

export interface BattleConfig {
  enemyId: string;
  enemyName: string;
  enemyFaction: Faction;
  enemyGeneralId?: string;
  enemyTroopCount: number;
  enemyTroopType: TroopType;
  difficulty: number;
}

export interface GameState {
  currentLayer: LayerType;
  currentCityId: string | null;
  playerFaction: Faction;
  resources: CityResources;
  gold: number;
  food: number;
  day: number;
  year: number;
  month: number;
  
  // Navigation state
  selectedCityId: string | null;
  targetCityId: string | null;
  battleConfig?: BattleConfig;

  // Event state
  completedEventIds: string[];
  flags: Record<string, boolean>;
}
