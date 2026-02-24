import React, { createContext, useContext, useState, ReactNode } from 'react';
import { GameState, LayerType, BattleConfig } from '../types';
import citiesData from '../data/cities.json';

interface GameContextType {
  gameState: GameState;
  switchLayer: (layer: LayerType) => void;
  enterCity: (cityId: string) => void;
  enterGovernment: () => void;
  startBattle: (enemyId: string, config?: BattleConfig) => void;
  exitCity: () => void;
  completeEvent: (eventId: string) => void;
  setFlag: (flag: string, value: boolean) => void;
  updateResources: (gold: number, food: number, population: number, morale?: number, security?: number) => void;
}

const defaultGameState: GameState = {
  currentLayer: 'strategy',
  currentCityId: null,
  playerFaction: 'shu', // Default player faction
  resources: {
    gold: 1000,
    food: 5000,
    population: 0, // Not really global, but placeholder
    morale: 80,
    security: 80
  },
  gold: 1000,
  food: 5000,
  day: 1,
  year: 184,
  month: 1,
  selectedCityId: null,
  targetCityId: null,
  completedEventIds: [],
  flags: {}
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [gameState, setGameState] = useState<GameState>(defaultGameState);

  const switchLayer = (layer: LayerType) => {
    setGameState(prev => ({ ...prev, currentLayer: layer }));
  };

  const completeEvent = (eventId: string) => {
    setGameState(prev => ({
      ...prev,
      completedEventIds: [...prev.completedEventIds, eventId]
    }));
  };

  const setFlag = (flag: string, value: boolean) => {
    setGameState(prev => ({
      ...prev,
      flags: { ...prev.flags, [flag]: value }
    }));
  };

  const updateResources = (gold: number, food: number, population: number, morale: number = 0, security: number = 0) => {
    setGameState(prev => ({
      ...prev,
      resources: {
        gold: prev.resources.gold + gold,
        food: prev.resources.food + food,
        population: prev.resources.population + population,
        morale: Math.min(100, Math.max(0, (prev.resources.morale || 80) + morale)),
        security: Math.min(100, Math.max(0, (prev.resources.security || 80) + security))
      },
      // Also update top-level aliases if they exist (legacy support)
      gold: (prev.gold || 0) + gold,
      food: (prev.food || 0) + food
    }));
  };

  const enterCity = (cityId: string) => {
    // Check if city belongs to player or is friendly
    const city = citiesData.find(c => c.id === cityId);
    if (city && city.faction === gameState.playerFaction) {
      setGameState(prev => ({
        ...prev,
        currentLayer: 'city',
        currentCityId: cityId
      }));
    } else {
      // Enemy city -> Battle
      // Default battle config for city siege
      startBattle(cityId, {
        enemyId: cityId,
        enemyName: city ? city.name : 'Unknown City',
        enemyFaction: city ? (city.faction as any) : 'other',
        enemyTroopCount: 50,
        enemyTroopType: 'infantry',
        difficulty: 2
      });
    }
  };

  const enterGovernment = () => {
    setGameState(prev => ({ ...prev, currentLayer: 'government' }));
  };

  const startBattle = (enemyId: string, config?: BattleConfig) => {
    setGameState(prev => ({
      ...prev,
      currentLayer: 'battle',
      targetCityId: enemyId,
      battleConfig: config
    }));
  };

  const exitCity = () => {
    setGameState(prev => ({
      ...prev,
      currentLayer: 'strategy',
      currentCityId: null
    }));
  };

  return (
    <GameContext.Provider value={{
      gameState,
      switchLayer,
      enterCity,
      enterGovernment,
      startBattle,
      exitCity,
      completeEvent,
      setFlag,
      updateResources
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
