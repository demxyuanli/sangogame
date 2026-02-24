import { TerrainType } from './Pathfinding';

export const createHexTile = (size: number, type: TerrainType): HTMLCanvasElement => {
    const width = Math.ceil(Math.sqrt(3) * size);
    const height = Math.ceil(2 * size);
    
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return canvas;

    // Center coordinates
    const cx = width / 2;
    const cy = height / 2;

    // Create Hexagon Path for Clipping
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const angle_deg = 30 + 60 * i;
        const angle_rad = Math.PI / 180 * angle_deg;
        const px = cx + size * Math.cos(angle_rad);
        const py = cy + size * Math.sin(angle_rad);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    
    // Save context for clipping
    ctx.save();
    ctx.clip();

    // Base Background
    switch (type) {
        case 'plain':
            ctx.fillStyle = '#8FBC8F'; // Dark Sea Green
            ctx.fillRect(0, 0, width, height);
            // Grass texture
            for (let i = 0; i < 40; i++) {
                ctx.fillStyle = Math.random() > 0.5 ? '#90EE90' : '#556B2F';
                const x = Math.random() * width;
                const y = Math.random() * height;
                ctx.fillRect(x, y, 2, 2);
            }
            break;

        case 'forest':
            ctx.fillStyle = '#228B22'; // Forest Green
            ctx.fillRect(0, 0, width, height);
            // Trees
            for (let i = 0; i < 20; i++) {
                const x = Math.random() * width;
                const y = Math.random() * height;
                
                // Trunk
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(x, y, 2, 4);
                
                // Leaves (Triangle)
                ctx.fillStyle = '#006400';
                ctx.beginPath();
                ctx.moveTo(x + 1, y - 6);
                ctx.lineTo(x - 3, y);
                ctx.lineTo(x + 5, y);
                ctx.fill();
            }
            break;

        case 'mountain':
            ctx.fillStyle = '#808080'; // Gray
            ctx.fillRect(0, 0, width, height);
            // Peaks
            for (let i = 0; i < 10; i++) {
                const x = Math.random() * width;
                const y = Math.random() * height;
                const s = 4 + Math.random() * 6;
                
                ctx.fillStyle = '#A9A9A9'; // Dark Gray
                ctx.beginPath();
                ctx.moveTo(x, y - s);
                ctx.lineTo(x - s, y + s);
                ctx.lineTo(x + s, y + s);
                ctx.fill();
                
                // Snow cap
                ctx.fillStyle = '#FFF';
                ctx.beginPath();
                ctx.moveTo(x, y - s);
                ctx.lineTo(x - s/3, y - s/3);
                ctx.lineTo(x + s/3, y - s/3);
                ctx.fill();
            }
            break;

        case 'river':
            ctx.fillStyle = '#4682B4'; // Steel Blue
            ctx.fillRect(0, 0, width, height);
            // Waves
            ctx.strokeStyle = '#87CEEB'; // Sky Blue
            ctx.lineWidth = 1;
            for (let i = 0; i < 15; i++) {
                const x = Math.random() * width;
                const y = Math.random() * height;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + 5, y);
                ctx.stroke();
            }
            break;

        case 'city':
            ctx.fillStyle = '#DAA520'; // Goldenrod
            ctx.fillRect(0, 0, width, height);
            // Walls/Houses
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(cx - 8, cy - 8, 16, 16);
            ctx.fillStyle = '#A0522D';
            ctx.beginPath();
            ctx.moveTo(cx, cy - 16);
            ctx.lineTo(cx - 10, cy - 8);
            ctx.lineTo(cx + 10, cy - 8);
            ctx.fill();
            break;
            
        default:
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, width, height);
    }

    // Restore context (remove clip)
    ctx.restore();

    // Draw Hex Outline
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const angle_deg = 30 + 60 * i;
        const angle_rad = Math.PI / 180 * angle_deg;
        const px = cx + size * Math.cos(angle_rad);
        const py = cy + size * Math.sin(angle_rad);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    return canvas;
};
