import React, { useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import citiesData from '../data/cities.json';

const CityLayer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { gameState, exitCity, enterGovernment } = useGame();
  
  const currentCity = citiesData.find(c => c.id === gameState.currentCityId);

  // Define buildings with relative positions (percent of screen)
  const buildings = [
    { id: 'gate', name: 'Gate', x: 0.4, y: 0.8, w: 0.2, h: 0.1, action: exitCity, color: '#8B4513' },
    { id: 'government', name: 'Government', x: 0.4, y: 0.1, w: 0.2, h: 0.2, action: enterGovernment, color: '#FFD700' },
    { id: 'market', name: 'Market', x: 0.1, y: 0.4, w: 0.2, h: 0.2, action: () => alert('Market not implemented'), color: '#CD853F' },
    { id: 'barracks', name: 'Barracks', x: 0.7, y: 0.4, w: 0.2, h: 0.2, action: () => alert('Barracks not implemented'), color: '#A52A2A' },
    { id: 'palace', name: 'Palace', x: 0.4, y: 0.4, w: 0.2, h: 0.2, action: () => alert('Palace (Save/Load) not implemented'), color: '#800080' },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      // Background
      ctx.fillStyle = '#D2B48C';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Title
      ctx.fillStyle = '#000';
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(currentCity?.name || 'Unknown City', canvas.width / 2, 30);

      // Buildings
      buildings.forEach(b => {
        const bx = b.x * canvas.width;
        const by = b.y * canvas.height;
        const bw = b.w * canvas.width;
        const bh = b.h * canvas.height;

        ctx.fillStyle = b.color;
        ctx.fillRect(bx, by, bw, bh);

        ctx.fillStyle = '#FFF';
        ctx.font = '16px sans-serif';
        ctx.fillText(b.name, bx + bw / 2, by + bh / 2 + 5);
      });
      
      requestAnimationFrame(render);
    };

    render();
  }, [currentCity, canvasRef.current?.width, canvasRef.current?.height]);

  const handleClick = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    buildings.forEach(b => {
      const bx = b.x * canvas.width;
      const by = b.y * canvas.height;
      const bw = b.w * canvas.width;
      const bh = b.h * canvas.height;

      if (clickX >= bx && clickX <= bx + bw && clickY >= by && clickY <= by + bh) {
        b.action();
      }
    });
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <canvas
        ref={canvasRef}
        width={window.innerWidth}
        height={window.innerHeight}
        onClick={handleClick}
        style={{ display: 'block' }}
      />
    </div>
  );
};

export default CityLayer;
