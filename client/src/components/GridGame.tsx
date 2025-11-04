import { useEffect, useRef, useState } from 'react';

const GRID_WIDTH = 16;
const GRID_HEIGHT = 26;
const CELL_SIZE = 30;

interface Player {
  x: number;
  y: number;
  type: 'O' | 'X';
  id: number;
}

export default function GridGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [defenders, setDefenders] = useState<Player[]>([
    { x: 0, y: 1, type: 'X', id: 1 },
    { x: 0, y: 3, type: 'X', id: 2 },
    { x: 0, y: 5, type: 'X', id: 3 },
    { x: 0, y: 7, type: 'X', id: 4 },
    { x: 0, y: 9, type: 'X', id: 5 },
    { x: 0, y: 11, type: 'X', id: 6 },
  ]);

  const [attackers, setAttackers] = useState<Player[]>([
    { x: 15, y: 25, type: 'O', id: 7 },
    { x: 15, y: 23, type: 'O', id: 8 },
    { x: 15, y: 21, type: 'O', id: 9 },
    { x: 15, y: 19, type: 'O', id: 10 },
    { x: 15, y: 17, type: 'O', id: 11 },
    { x: 15, y: 15, type: 'O', id: 12 },
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines (invisible in final, but helpful for debugging)
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= GRID_WIDTH; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_SIZE, 0);
      ctx.lineTo(x * CELL_SIZE, GRID_HEIGHT * CELL_SIZE);
      ctx.stroke();
    }
    for (let y = 0; y <= GRID_HEIGHT; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_SIZE);
      ctx.lineTo(GRID_WIDTH * CELL_SIZE, y * CELL_SIZE);
      ctx.stroke();
    }

    // Draw bottom goal (x: 7-9, y: 0-1) - remember y is flipped in canvas
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(
      7 * CELL_SIZE,
      (GRID_HEIGHT - 1) * CELL_SIZE,
      3 * CELL_SIZE,
      2 * CELL_SIZE
    );

    // Draw top goal (x: 7-9, y: 25-26)
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(
      7 * CELL_SIZE,
      0,
      3 * CELL_SIZE,
      2 * CELL_SIZE
    );

    // Draw defenders (X)
    defenders.forEach(player => {
      const canvasY = GRID_HEIGHT - player.y - 1;
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(
        player.x * CELL_SIZE + 5,
        canvasY * CELL_SIZE + 5,
        CELL_SIZE - 10,
        CELL_SIZE - 10
      );
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('X', player.x * CELL_SIZE + CELL_SIZE / 2, canvasY * CELL_SIZE + CELL_SIZE / 2);
    });

    // Draw attackers (O)
    attackers.forEach(player => {
      const canvasY = GRID_HEIGHT - player.y - 1;
      ctx.fillStyle = '#10B981';
      ctx.fillRect(
        player.x * CELL_SIZE + 5,
        canvasY * CELL_SIZE + 5,
        CELL_SIZE - 10,
        CELL_SIZE - 10
      );
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('O', player.x * CELL_SIZE + CELL_SIZE / 2, canvasY * CELL_SIZE + CELL_SIZE / 2);
    });

    // Draw coordinate labels
    ctx.fillStyle = '#888';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    
    // X-axis labels (bottom)
    for (let x = 0; x < GRID_WIDTH; x++) {
      ctx.fillText(x.toString(), x * CELL_SIZE + CELL_SIZE / 2, GRID_HEIGHT * CELL_SIZE + 15);
    }
    
    // Y-axis labels (left side)
    ctx.textAlign = 'right';
    for (let y = 0; y < GRID_HEIGHT; y++) {
      const gridY = GRID_HEIGHT - y - 1;
      ctx.fillText(y.toString(), -5, gridY * CELL_SIZE + CELL_SIZE / 2);
    }

  }, [defenders, attackers]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="mb-4 text-white">
        <h1 className="text-2xl font-bold mb-2">Grid-Based Game</h1>
        <p className="text-sm text-gray-400">
          Grid: {GRID_WIDTH} × {GRID_HEIGHT} units | Origin (0,0) at bottom-left
        </p>
      </div>
      
      <div className="relative bg-black p-4 rounded-lg">
        <canvas
          ref={canvasRef}
          width={GRID_WIDTH * CELL_SIZE}
          height={GRID_HEIGHT * CELL_SIZE}
          className="border border-gray-700"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 text-white">
        <div className="bg-gray-800 p-4 rounded">
          <h3 className="font-bold mb-2">Defenders (X) - Red</h3>
          <ul className="text-sm space-y-1">
            {defenders.map(d => (
              <li key={d.id}>Player {d.id}: ({d.x}, {d.y})</li>
            ))}
          </ul>
        </div>
        <div className="bg-gray-800 p-4 rounded">
          <h3 className="font-bold mb-2">Attackers (O) - Green</h3>
          <ul className="text-sm space-y-1">
            {attackers.map(a => (
              <li key={a.id}>Player {a.id}: ({a.x}, {a.y})</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
