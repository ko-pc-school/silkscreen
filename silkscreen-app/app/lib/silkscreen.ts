export type StyleType = 'warhol' | 'duotone' | 'mono';

interface RGBColor {
  r: number;
  g: number;
  b: number;
}

// Warhol-style color palettes (4 panels)
export const warholPalettes = [
  [
    { r: 255, g: 20, b: 147 },   // deep pink bg
    { r: 255, g: 255, b: 0 },    // yellow highlight
    { r: 0, g: 0, b: 0 },        // black shadow
  ],
  [
    { r: 0, g: 191, b: 255 },    // cyan bg
    { r: 255, g: 165, b: 0 },    // orange highlight
    { r: 20, g: 20, b: 20 },     // dark shadow
  ],
  [
    { r: 50, g: 205, b: 50 },    // lime bg
    { r: 255, g: 0, b: 100 },    // red highlight
    { r: 0, g: 0, b: 0 },        // black shadow
  ],
  [
    { r: 255, g: 140, b: 0 },    // orange bg
    { r: 138, g: 43, b: 226 },   // purple highlight
    { r: 0, g: 0, b: 0 },        // black shadow
  ],
];

// Duotone palettes
export const duotonePalettes = [
  { bg: { r: 240, g: 230, b: 210 }, fg: { r: 30, g: 30, b: 120 } },   // cream + navy
  { bg: { r: 255, g: 200, b: 180 }, fg: { r: 80, g: 20, b: 60 } },    // peach + burgundy
  { bg: { r: 200, g: 230, b: 200 }, fg: { r: 20, g: 60, b: 40 } },    // mint + forest
];

function toGrayscale(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function posterize(value: number, levels: number): number {
  const step = 255 / (levels - 1);
  return Math.round(Math.round(value / step) * step);
}

function applyHalftone(ctx: CanvasRenderingContext2D, width: number, height: number, dotSize: number = 4) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, width, height);
  
  for (let y = 0; y < height; y += dotSize * 2) {
    for (let x = 0; x < width; x += dotSize * 2) {
      const idx = (y * width + x) * 4;
      const gray = toGrayscale(data[idx], data[idx + 1], data[idx + 2]);
      const radius = (dotSize * (1 - gray / 255));
      
      if (radius > 0.3) {
        ctx.beginPath();
        ctx.arc(x + dotSize, y + dotSize, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${data[idx]}, ${data[idx+1]}, ${data[idx+2]}, 1)`;
        ctx.fill();
      }
    }
  }
}

export function processWarhol(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement
): void {
  const size = Math.min(sourceCanvas.width, sourceCanvas.height);
  targetCanvas.width = size * 2;
  targetCanvas.height = size * 2;
  
  const ctx = targetCanvas.getContext('2d')!;
  const srcCtx = sourceCanvas.getContext('2d')!;
  
  const panels = [
    { x: 0, y: 0 },
    { x: size, y: 0 },
    { x: 0, y: size },
    { x: size, y: size },
  ];
  
  panels.forEach((panel, i) => {
    const palette = warholPalettes[i];
    const imageData = srcCtx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
    const data = imageData.data;
    
    // Create temp canvas for this panel
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = size;
    tempCanvas.height = size;
    const tempCtx = tempCanvas.getContext('2d')!;
    
    // Scale source to square
    tempCtx.drawImage(sourceCanvas, 0, 0, size, size);
    const panelData = tempCtx.getImageData(0, 0, size, size);
    const pd = panelData.data;
    
    for (let j = 0; j < pd.length; j += 4) {
      const gray = toGrayscale(pd[j], pd[j+1], pd[j+2]);
      const posterized = posterize(gray, 3);
      
      let color: RGBColor;
      if (posterized < 80) {
        color = palette[2]; // shadow
      } else if (posterized < 170) {
        color = palette[0]; // midtone (bg color)
      } else {
        color = palette[1]; // highlight
      }
      
      pd[j] = color.r;
      pd[j+1] = color.g;
      pd[j+2] = color.b;
      pd[j+3] = 255;
    }
    
    tempCtx.putImageData(panelData, 0, 0);
    ctx.drawImage(tempCanvas, panel.x, panel.y, size, size);
    
    // Add subtle border between panels
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(panel.x, panel.y, size, size);
  });
}

export function processDuotone(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  paletteIndex: number = 0
): void {
  targetCanvas.width = sourceCanvas.width;
  targetCanvas.height = sourceCanvas.height;
  
  const ctx = targetCanvas.getContext('2d')!;
  ctx.drawImage(sourceCanvas, 0, 0);
  
  const imageData = ctx.getImageData(0, 0, targetCanvas.width, targetCanvas.height);
  const data = imageData.data;
  const palette = duotonePalettes[paletteIndex % duotonePalettes.length];
  
  for (let i = 0; i < data.length; i += 4) {
    const gray = toGrayscale(data[i], data[i+1], data[i+2]) / 255;
    const posterized = posterize(gray * 255, 4) / 255;
    
    data[i] = palette.bg.r + (palette.fg.r - palette.bg.r) * posterized;
    data[i+1] = palette.bg.g + (palette.fg.g - palette.bg.g) * posterized;
    data[i+2] = palette.bg.b + (palette.fg.b - palette.bg.b) * posterized;
    data[i+3] = 255;
  }
  
  ctx.putImageData(imageData, 0, 0);
  
  // Add halftone texture overlay
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = targetCanvas.width;
  tempCanvas.height = targetCanvas.height;
  const tempCtx = tempCanvas.getContext('2d')!;
  tempCtx.drawImage(targetCanvas, 0, 0);
  applyHalftone(tempCtx, tempCanvas.width, tempCanvas.height, 3);
  
  ctx.globalAlpha = 0.15;
  ctx.drawImage(tempCanvas, 0, 0);
  ctx.globalAlpha = 1.0;
}

export function processMono(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  accentColor: string = '#FF3366'
): void {
  targetCanvas.width = sourceCanvas.width;
  targetCanvas.height = sourceCanvas.height;
  
  const ctx = targetCanvas.getContext('2d')!;
  ctx.drawImage(sourceCanvas, 0, 0);
  
  const imageData = ctx.getImageData(0, 0, targetCanvas.width, targetCanvas.height);
  const data = imageData.data;
  
  // Parse accent color
  const hex = accentColor.replace('#', '');
  const accent = {
    r: parseInt(hex.substring(0, 2), 16),
    g: parseInt(hex.substring(2, 4), 16),
    b: parseInt(hex.substring(4, 6), 16),
  };
  
  for (let i = 0; i < data.length; i += 4) {
    const gray = toGrayscale(data[i], data[i+1], data[i+2]);
    const posterized = posterize(gray, 2); // hard black/white
    
    if (posterized > 128) {
      // Highlight: use accent color
      data[i] = accent.r;
      data[i+1] = accent.g;
      data[i+2] = accent.b;
    } else {
      // Shadow: black
      data[i] = 10;
      data[i+1] = 10;
      data[i+2] = 10;
    }
    data[i+3] = 255;
  }
  
  ctx.putImageData(imageData, 0, 0);
}
