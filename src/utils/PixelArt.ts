
// Simple Pixel Art System
// 16x16 Grids represented by arrays of strings

export type PixelGrid = string[];

export const PALETTE: Record<string, string> = {
  '.': 'transparent',
  ' ': 'transparent',
  'R': '#D32F2F', // Red
  'G': '#388E3C', // Green
  'B': '#212121', // Black/Dark Grey
  'S': '#FFCC80', // Skin
  'W': '#FFFFFF', // White
  'Y': '#FFD700', // Yellow/Gold
  'P': '#7B1FA2', // Purple
  'U': '#1976D2', // Blue
  'O': '#F57C00', // Orange
  'M': '#795548', // Brown
  'K': '#000000', // Pure Black
  'L': '#B0BEC5', // Silver/Light Grey
};

// Guan Yu: Green Robe, Red Face, Long Black Beard, Hat
export const GUAN_YU: PixelGrid = [
  ".....GGGGG......",
  "....GGGGGGG.....",
  "....GSSSSSG.....",
  "....SSSSSSS.....",
  "....SSKSSSK.....",
  "....SSSSSSS.....",
  "....KKSSSKK.....",
  "....KKSSSKK.....",
  "....KKKSSKKK....",
  "...GKKKKKKKKG...",
  "..GGKKKKKKKKGG..",
  ".GGGGGGGGGGGGGG.",
  ".GGGGGGGGGGGGGG.",
  ".GGG.GGGGGG.GGG.",
  ".GG..GGGGGG..GG.",
  ".....GG..GG.....",
];

// Zhang Fei: Black Armor, Dark Face, Wild Hair/Beard
export const ZHANG_FEI: PixelGrid = [
  "....KKKKKKK.....",
  "...KKKKKKKKK....",
  "...KKMSSSMKK....",
  "...KMSSSSSMK....",
  "...KSSKSKSSK....",
  "...KKSSSSSKK....",
  "...KKKSSSKKK....",
  "...KKKSSSKKK....",
  "...KKKKKKKKK....",
  "..BKKKKKKKKKB...",
  ".BBBKKKKKKKKBBB.",
  ".BBBBBBBBBBBBBB.",
  ".BBBBBBBBBBBBBB.",
  ".BBB.BBBBBB.BBB.",
  ".BB..BBBBBB..BB.",
  ".....LL..LL.....",
];

// Cao Cao: Purple/Blue Robe, Official Hat, Pale Face
export const CAO_CAO: PixelGrid = [
  ".....KKKKK......",
  "....KUKKKUK.....",
  "....UUUUUUU.....",
  "....SSSSSSS.....",
  "....SSKSSSK.....",
  "....SSSSSSS.....",
  ".....KSSSK......",
  ".....KSSSK......",
  "....PPPPPPP.....",
  "...PPPPPPPPP....",
  "..PPPPPPPPPPP...",
  ".PPPPPPPPPPPPP.",
  ".PPPPPPPPPPPPP.",
  ".PPP.PPPPP.PPP.",
  ".PP..PPPPP..PP.",
  ".....PP..PP.....",
];

// Generic Soldier (Red/Shu)
export const SOLDIER_SHU: PixelGrid = [
  ".....LLLLL......",
  "....LLLLLLL.....",
  "....LSSSSSL.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....RRRRRRR.....",
  "...RRRRRRRRR....",
  "..RRRRRRRRRRR...",
  ".RRRRRRRRRRRRR.",
  ".RRRRRRRRRRRRR.",
  ".RRR.RRRRR.RRR.",
  ".RR..RRRRR..RR.",
  ".....LL..LL.....",
  ".....LL..LL.....",
  ".....LL..LL.....",
  ".....LL..LL.....",
];

// Generic Soldier (Blue/Wei)
export const SOLDIER_WEI: PixelGrid = [
  ".....LLLLL......",
  "....LLLLLLL.....",
  "....LSSSSSL.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....UUUUUUU.....",
  "...UUUUUUUUU....",
  "..UUUUUUUUUUU...",
  ".UUUUUUUUUUUUU.",
  ".UUUUUUUUUUUUU.",
  ".UUU.UUUUU.UUU.",
  ".UU..UUUUU..UU.",
  ".....LL..LL.....",
  ".....LL..LL.....",
  ".....LL..LL.....",
  ".....LL..LL.....",
];

// Generic Soldier (Yellow/Other)
export const SOLDIER_OTHER: PixelGrid = [
  ".....YYY........",
  "....YYYYY.......",
  "....YSSSY.......",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....MMMMMMM.....",
  "...MMMMMMMMM....",
  "..MMMMMMMMMMM...",
  ".MMMMMMMMMMMMM.",
  ".MMM.MMMMM.MMM.",
  ".MM..MMMMM..MM.",
  ".....LL..LL.....",
  ".....LL..LL.....",
  ".....LL..LL.....",
  ".....LL..LL.....",
  ".....LL..LL.....",
];

// Cavalry (Horse + Rider)
export const CAVALRY_SHU: PixelGrid = [
  "......G.........",
  ".....GGG........",
  "....GSSSG.......",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....GGGGGGG.....",
  "...GGGGGGGGG....",
  "..MMMMMMMMMMM...",
  ".MMMMMMMMMMMMM.",
  "MMMMMMMMMMMMMMMM",
  "MMMMMMMMMMMMMMMM",
  "M.MMMM..MMMM.M..",
  "..MMMM..MMMM....",
  "..MMMM..MMMM....",
  "..LLLL..LLLL....",
  "..LLLL..LLLL....",
];

export const CAVALRY_WEI: PixelGrid = [
  "......U.........",
  ".....UUU........",
  "....USSSU.......",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....UUUUUUU.....",
  "...UUUUUUUUU....",
  "..MMMMMMMMMMM...",
  ".MMMMMMMMMMMMM.",
  "MMMMMMMMMMMMMMMM",
  "MMMMMMMMMMMMMMMM",
  "M.MMMM..MMMM.M..",
  "..MMMM..MMMM....",
  "..MMMM..MMMM....",
  "..LLLL..LLLL....",
  "..LLLL..LLLL....",
];

// Archer (Bow)
export const ARCHER_SHU: PixelGrid = [
  ".....LLLLL......",
  "....LLLLLLL.....",
  "....LSSSSSL.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....RRRRRRR.....",
  "...RRRRRRRRR....",
  "..RRR.M.RRRRR...",
  ".RRRR.M.RRRRRR.",
  ".RRR.M.M.RRRRR.",
  ".RRR.M.M.RRRRR.",
  ".RR..M.M..RR...",
  ".....M.M........",
  ".....L.L........",
  ".....L.L........",
  ".....L.L........",
];

export const ARCHER_WEI: PixelGrid = [
  ".....LLLLL......",
  "....LLLLLLL.....",
  "....LSSSSSL.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....UUUUUUU.....",
  "...UUUUUUUUU....",
  "..UUU.M.UUUUU...",
  ".UUUU.M.UUUUUU.",
  ".UUU.M.M.UUUUU.",
  ".UUU.M.M.UUUUU.",
  ".UU..M.M..UU...",
  ".....M.M........",
  ".....L.L........",
  ".....L.L........",
  ".....L.L........",
];

// Liu Bei: White/Green Robe, Benevolent look, long ears (suggested by width)
export const LIU_BEI: PixelGrid = [
  ".....KKKKK......",
  "....KKKKKKK.....",
  "....KSSSSSK.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....WWWWWWW.....",
  "...WWWWWWWWW....",
  "..WWWWWWWWWWW...",
  ".WWWWWWWWWWWWW.",
  ".WWWWWWWWWWWWW.",
  ".WWW.WWWWW.WWW.",
  ".WW..WWWWW..WW.",
  ".....WW..WW.....",
  ".....LL..LL.....",
];

export const GENERIC_GENERAL_WEI: PixelGrid = [
  ".....KKKKK......",
  "....KKUKKUK.....",
  "....UUUUUUU.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  ".....LLLLL......",
  "....UUUUUUU.....",
  "...UUUUUUUUU....",
  "..UUUUUUUUUUU...",
  ".UUUUUUUUUUUUU.",
  ".UUUUUUUUUUUUU.",
  ".UUU.UUUUU.UUU.",
  ".UU..UUUUU..UU.",
  ".....UU..UU.....",
  ".....LL..LL.....",
];

export const GENERIC_GENERAL_SHU: PixelGrid = [
  ".....KKKKK......",
  "....KKGKKGK.....",
  "....GGGGGGG.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  "....SSSSSSS.....",
  ".....LLLLL......",
  "....GGGGGGG.....",
  "...GGGGGGGGG....",
  "..GGGGGGGGGGG...",
  ".GGGGGGGGGGGGG.",
  ".GGGGGGGGGGGGG.",
  ".GGG.GGGGG.GGG.",
  ".GG..GGGGG..GG.",
  ".....GG..GG.....",
  ".....LL..LL.....",
];

// Terrain Tiles (16x16)
export const TILE_GRASS: PixelGrid = [
  "GGGGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGGGG",
  "GGGG.G.GGGGGGGGG",
  "GGGGGGGGGGGGGGGG",
  "GGGGGGGGGG.G.GGG",
  "GG.G.GGGGGGGGGGG",
  "GGGGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGGGG",
  "GGGGGGGG.G.GGGGG",
  "GGGGGGGGGGGGGGGG",
  "GGG.G.GGGGGGGGGG",
  "GGGGGGGGGGGGGGGG",
  "GGGGGGGGGGGG.G.G",
  "GGGGGGGGGGGGGGGG",
  "GG.G.GGGGGGGGGGG",
  "GGGGGGGGGGGGGGGG",
];

export const TILE_FOREST: PixelGrid = [
  "GGGGGGGGGGGGGGGG",
  "GGGGG.GG.GGGGGGG",
  "GGG..GGGG..GGGGG",
  "GG.GGGGGGGG.GGGG",
  "G.GGGGGGGGGG.GGG",
  "G.GGGGGGGGGG.GGG",
  "GG.GGGGGGGG.GGGG",
  "GGG..GGGG..GGGGG",
  "GGGGG.MM.GGGGGGG",
  "GGGGGGMMGGGGGGGG",
  "GGGGGGMMGGGGGGGG",
  "GGGGGGMMGGGGGGGG",
  "GGGGGMMMMGGGGGGG",
  "GGGGMMMMMMGGGGGG",
  "GGGGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGGGG",
];

export const TILE_WATER: PixelGrid = [
  "UUUUUUUUUUUUUUUU",
  "UUUUUUUUUUUUUUUU",
  "UU.UUUUUUUUUUUUU",
  "UUUUUUUUUU.UUUUU",
  "UUUUUUUUUUUUUUUU",
  "UUUUUU.UUUUUUUUU",
  "UUUUUUUUUUUUUUUU",
  "UUUUUUUUUUUUUUUU",
  "UU.UUUUUUUUUUUUU",
  "UUUUUUUUUU.UUUUU",
  "UUUUUUUUUUUUUUUU",
  "UUUUUU.UUUUUUUUU",
  "UUUUUUUUUUUUUUUU",
  "UUUUUUUUUUUUUUUU",
  "UU.UUUUUUUUUUUUU",
  "UUUUUUUUUUUUUUUU",
];

export const TILE_MOUNTAIN: PixelGrid = [
  "LLLLLLLLLLLLLLLL",
  "LLLLLLLLLLLLLLLL",
  "LLLLLL.LLLLLLLLL",
  "LLLLL.LL.LLLLLLL",
  "LLLL.LLLL.LLLLLL",
  "LLL.LLLLLL.LLLLL",
  "LL.LLLLLLLL.LLLL",
  "L.LLLLLLLLLL.LLL",
  ".LLLLLLLLLLLL.LL",
  "LLLLLLLLLLLLLLLL",
  "LLLLLLLLLLLLLLLL",
  "LLLLLLLLLLLLLLLL",
  "LLLLLLLLLLLLLLLL",
  "LLLLLLLLLLLLLLLL",
  "LLLLLLLLLLLLLLLL",
  "LLLLLLLLLLLLLLLL",
];

// Props (Transparent background)
export const PROP_TREE: PixelGrid = [
  "......GGG.......",
  ".....GGGGG......",
  "....GGGGGGG.....",
  "...GGGGGGGGG....",
  "...GGGGGGGGG....",
  "....GGGGGGG.....",
  ".....GGGGG......",
  "......MMM.......",
  "......MMM.......",
  "......MMM.......",
  "......MMM.......",
  ".....MMMMM......",
  "....MMMMMMM.....",
  "................",
  "................",
  "................",
];

export const PROP_ROCK: PixelGrid = [
  "................",
  "................",
  "................",
  "......LLL.......",
  ".....LLLLL......",
  "....LLLLLLL.....",
  "...LLLLLLLLL....",
  "..LLLLLLLLLLL...",
  "..LLLLLLLLLLL...",
  "..LLLLLLLLLLL...",
  "...LLLLLLLLL....",
  "....LLLLLLL.....",
  ".....LLLLL......",
  "................",
  "................",
  "................",
];

export const SKILL_EFFECT_FIRE: PixelGrid = [
  ".......R........",
  "......ROR.......",
  ".....ROOR.......",
  "....ROOOR.......",
  "...ROOOOR.......",
  "...ROOOOR.......",
  "....ROOOR.......",
  ".....ROR........",
  "......R.........",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
];

export const SKILL_EFFECT_HEAL: PixelGrid = [
  "................",
  ".......G........",
  "......GGG.......",
  ".....GGGGG......",
  "....GGGGGGG.....",
  "...GGGGGGGGG....",
  "......GGG.......",
  "......GGG.......",
  "......GGG.......",
  "......GGG.......",
  "......GGG.......",
  "................",
  "................",
  "................",
  "................",
  "................",
];

export const SKILL_EFFECT_BUFF: PixelGrid = [
  "................",
  ".......P........",
  "......P.P.......",
  ".....P...P......",
  "....P.....P.....",
  "...P.......P....",
  "..P.........P...",
  ".P...........P..",
  "..P.........P...",
  "...P.......P....",
  "....P.....P.....",
  ".....P...P......",
  "......P.P.......",
  ".......P........",
  "................",
  "................",
];

export const getSkillArt = (type: string): PixelGrid => {
    switch(type) {
        case 'fire': return SKILL_EFFECT_FIRE;
        case 'heal': return SKILL_EFFECT_HEAL;
        case 'buff': return SKILL_EFFECT_BUFF;
        default: return SKILL_EFFECT_FIRE;
    }
};

export const getTerrainArt = (type: string): PixelGrid => {
  switch (type) {
    case 'grass': return TILE_GRASS;
    case 'forest': return TILE_FOREST;
    case 'water': return TILE_WATER;
    case 'mountain': return TILE_MOUNTAIN;
    case 'tree': return PROP_TREE; // Also support props
    case 'rock': return PROP_ROCK; // Also support props
    default: return TILE_GRASS;
  }
};

export const drawPixelArt = (
  ctx: CanvasRenderingContext2D,
  grid: PixelGrid,
  x: number,
  y: number,
  size: number, // Total size in pixels
  flipX: boolean = false
) => {
  const pixelSize = size / 16;
  const halfSize = size / 2;

  ctx.save();
  ctx.translate(x, y);
  if (flipX) {
    ctx.scale(-1, 1);
  }
  // Draw centered
  ctx.translate(-halfSize, -halfSize);

  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      const char = grid[r][c];
      const color = PALETTE[char];
      if (color && color !== 'transparent') {
        ctx.fillStyle = color;
        ctx.fillRect(c * pixelSize, r * pixelSize, pixelSize, pixelSize);
      }
    }
  }
  ctx.restore();
};

export const getCharacterArt = (name: string, faction: string, type: string): PixelGrid => {
  // Check specific names first
  if (name.includes('Guan Yu') || name.includes('关羽')) return GUAN_YU;
  if (name.includes('Zhang Fei') || name.includes('张飞')) return ZHANG_FEI;
  if (name.includes('Cao Cao') || name.includes('曹操')) return CAO_CAO;
  if (name.includes('Liu Bei') || name.includes('刘备')) return LIU_BEI;

  // Fallback by type/faction
  if (type === 'infantry') {
    if (faction === 'player' || faction === 'shu') return SOLDIER_SHU;
    if (faction === 'enemy' || faction === 'wei') return SOLDIER_WEI;
    return SOLDIER_OTHER;
  }
  if (type === 'soldier') { // Legacy support
    if (faction === 'player' || faction === 'shu') return SOLDIER_SHU;
    if (faction === 'enemy' || faction === 'wei') return SOLDIER_WEI;
    return SOLDIER_OTHER;
  }
  if (type === 'cavalry') {
      if (faction === 'player' || faction === 'shu') return CAVALRY_SHU;
      if (faction === 'enemy' || faction === 'wei') return CAVALRY_WEI;
      return CAVALRY_SHU; // Default
  }
  if (type === 'archer') {
      if (faction === 'player' || faction === 'shu') return ARCHER_SHU;
      if (faction === 'enemy' || faction === 'wei') return ARCHER_WEI;
      return ARCHER_SHU; // Default
  }

  // Fallback General
  if (faction === 'player' || faction === 'shu') return GENERIC_GENERAL_SHU; 
  if (faction === 'enemy' || faction === 'wei') return GENERIC_GENERAL_WEI; 
  
  return SOLDIER_OTHER;
};
