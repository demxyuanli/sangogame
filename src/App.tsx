import React, { Suspense, lazy } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import './App.css';

// Lazy load layers for code splitting
const StrategyLayer = lazy(() => import('./layers/StrategyLayer'));
const CityLayer = lazy(() => import('./layers/CityLayer'));
const GovernmentLayer = lazy(() => import('./layers/GovernmentLayer'));
const BattleLayer = lazy(() => import('./layers/BattleLayer'));

const GameContent: React.FC = () => {
  const { gameState } = useGame();

  const renderLayer = () => {
    switch (gameState.currentLayer) {
      case 'strategy':
        return <StrategyLayer />;
      case 'city':
        return <CityLayer />;
      case 'government':
        return <GovernmentLayer />;
      case 'battle':
        return <BattleLayer />;
      default:
        return <StrategyLayer />;
    }
  };

  return (
    <div className="game-container">
      <Suspense fallback={<div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh', 
        color: 'white',
        fontSize: '24px'
      }}>Loading...</div>}>
        {renderLayer()}
      </Suspense>
      <div className="ui-overlay">
        <div className="status-bar">
          <span>Year: {gameState.year} Month: {gameState.month} Day: {gameState.day}</span>
          <span>Gold: {gameState.gold}</span>
          <span>Food: {gameState.food}</span>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}

export default App;
