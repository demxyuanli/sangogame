import React, { useEffect, useState, useRef } from 'react';
import { useGame } from '../context/GameContext';
import eventsData from '../data/events.json';

const GovernmentLayer: React.FC = () => {
  const { gameState, switchLayer, completeEvent, setFlag, updateResources } = useGame();
  const [activeEvent, setActiveEvent] = useState<any>(null);
  const [currentStepId, setCurrentStepId] = useState<string | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Check for events
  useEffect(() => {
    if (!activeEvent) {
      const event = eventsData.find(e => 
        e.trigger.type === 'enter_government' &&
        (!e.trigger.cityId || e.trigger.cityId === gameState.currentCityId) &&
        !gameState.completedEventIds.includes(e.id)
      );
      
      if (event) {
        setActiveEvent(event);
        setCurrentStepId(event.steps[0].id || '0');
      }
    }
  }, [gameState.currentCityId, gameState.completedEventIds, activeEvent]);

  // Render logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#F5DEB3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Interior
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(100, 100, canvas.width - 200, canvas.height - 200); // Floor
    
    // Draw Characters (Placeholder)
    ctx.fillStyle = '#0000FF';
    ctx.fillRect(canvas.width / 2 - 50, canvas.height / 2 - 50, 100, 100); // Official

    // Draw UI Overlay for Dialogue or Menu
    if (activeEvent) {
      drawDialogue(ctx, canvas);
    } else {
      drawMenu(ctx, canvas);
    }

  }, [activeEvent, currentStepId, gameState.resources]); // Re-render when resources change

  const drawDialogue = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    let step = null;
    if (currentStepId === null || currentStepId === '0') {
      step = activeEvent.steps[0];
    } else {
      step = activeEvent.steps.find((s: any) => s.id === currentStepId);
    }

    if (!step) return;

    // Draw Text Box
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(50, canvas.height - 150, canvas.width - 100, 120);
    
    ctx.fillStyle = '#FFF';
    ctx.font = '20px sans-serif';
    
    if (step.type === 'dialogue') {
      ctx.fillText(`${step.speaker}: ${step.textKey}`, 70, canvas.height - 100);
      ctx.font = '16px sans-serif';
      ctx.fillText('(Click to continue)', canvas.width - 200, canvas.height - 50);
    } else if (step.type === 'choice') {
      ctx.fillText(step.textKey, 70, canvas.height - 100);
      
      step.options.forEach((opt: any, index: number) => {
        ctx.fillStyle = '#444';
        ctx.fillRect(70, canvas.height - 90 + (index * 30), 300, 25);
        ctx.fillStyle = '#FFF';
        ctx.fillText(opt.labelKey, 80, canvas.height - 70 + (index * 30));
      });
    }
  };

  const menuOptions = [
    { label: 'Develop Agriculture (Cost: 100G, +500 Food)', action: 'agriculture' },
    { label: 'Develop Commerce (Cost: 100G, +200 Gold)', action: 'commerce' },
    { label: 'Recruit Soldiers (Cost: 200G/200F, +100 Troops)', action: 'recruit' },
    { label: 'Train Troops (Cost: 100G, +5 Morale)', action: 'train' },
    { label: 'Patrol City (Cost: 100F, +5 Security)', action: 'patrol' },
    { label: 'Back to City', action: 'back' }
  ];

  const drawMenu = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    // Resource Bar
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, 40);
    ctx.fillStyle = '#FFF';
    ctx.font = '16px sans-serif'; // Slightly smaller font to fit more
    ctx.textAlign = 'left';
    ctx.fillText(`Gold: ${gameState.resources.gold}  Food: ${gameState.resources.food}  Troops: ${gameState.resources.population}  Morale: ${gameState.resources.morale || 80}  Security: ${gameState.resources.security || 80}`, 20, 26);

    // Menu Box
    const menuWidth = 400;
    const menuHeight = 400; // Increased height
    const menuX = canvas.width - menuWidth - 50;
    const menuY = 100;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(menuX, menuY, menuWidth, menuHeight);
    
    ctx.fillStyle = '#FFD700';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Internal Affairs', menuX + menuWidth / 2, menuY + 40);

    ctx.font = '18px sans-serif';
    ctx.textAlign = 'left';
    
    menuOptions.forEach((opt, i) => {
      // Hover effect could be added if we tracked mouse pos, but for now just static
      ctx.fillStyle = '#FFF';
      ctx.fillText(`${i + 1}. ${opt.label}`, menuX + 30, menuY + 90 + i * 50);
      
      // Button outline
      ctx.strokeStyle = '#AAA';
      ctx.strokeRect(menuX + 20, menuY + 65 + i * 50, menuWidth - 40, 35);
    });
  };

  const handleClick = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeEvent) {
      handleEventClick(x, y, canvas);
    } else {
      handleMenuClick(x, y, canvas);
    }
  };

  const handleEventClick = (x: number, y: number, canvas: HTMLCanvasElement) => {
    let step = null;
    if (currentStepId === null || currentStepId === '0') {
      step = activeEvent.steps[0];
    } else {
      step = activeEvent.steps.find((s: any) => s.id === currentStepId);
    }

    if (!step) return;

    if (step.type === 'dialogue') {
      if (step.nextStep === 'end') {
        completeEvent(activeEvent.id);
        setActiveEvent(null);
        setCurrentStepId(null);
      } else {
        setCurrentStepId(step.nextStep);
      }
    } else if (step.type === 'choice') {
      step.options.forEach((opt: any, index: number) => {
        const bx = 70;
        const by = canvas.height - 90 + (index * 30);
        const bw = 300;
        const bh = 25;

        if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) {
          if (opt.setFlag) {
            setFlag(opt.setFlag, true);
          }
          if (opt.nextStep === 'end') {
            completeEvent(activeEvent.id);
            setActiveEvent(null);
            setCurrentStepId(null);
          } else {
            setCurrentStepId(opt.nextStep);
          }
        }
      });
    }
  };

  const handleMenuClick = (x: number, y: number, canvas: HTMLCanvasElement) => {
    const menuWidth = 400;
    const menuX = canvas.width - menuWidth - 50;
    const menuY = 100;

    menuOptions.forEach((opt, i) => {
      const by = menuY + 65 + i * 50;
      const bh = 35;
      
      if (x > menuX + 20 && x < menuX + menuWidth - 20 && y > by && y < by + bh) {
        // Execute Action
        switch (opt.action) {
          case 'agriculture':
            if (gameState.resources.gold >= 100) {
              updateResources(-100, 500, 0);
              alert('Agriculture developed! Food +500');
            } else {
              alert('Not enough gold!');
            }
            break;
          case 'commerce':
            if (gameState.resources.gold >= 100) {
              updateResources(100, 0, 0); // Cost 100, Gain 200 -> Net +100
              alert('Commerce developed! Gold +200 (Profit 100)');
            } else {
              alert('Not enough gold!');
            }
            break;
          case 'recruit':
            if (gameState.resources.gold >= 200 && gameState.resources.food >= 200) {
              updateResources(-200, -200, 100, 0, 0);
              alert('Recruitment complete! Troops +100');
            } else {
              alert('Not enough resources!');
            }
            break;
          case 'train':
            if (gameState.resources.gold >= 100) {
                updateResources(-100, 0, 0, 5, 0);
                alert('Troops trained! Morale +5');
            } else {
                alert('Not enough gold!');
            }
            break;
          case 'patrol':
            if (gameState.resources.food >= 100) {
                updateResources(0, -100, 0, 0, 5);
                alert('City patrolled! Security +5');
            } else {
                alert('Not enough food!');
            }
            break;
          case 'back':
            switchLayer('city');
            break;
        }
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

export default GovernmentLayer;
