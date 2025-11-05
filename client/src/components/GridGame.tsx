import { useEffect, useRef, useState } from 'react';
import { useGridGame, GameState, Player } from '../lib/stores/useGridGame';

const GRID_WIDTH = 16;
const GRID_HEIGHT = 26;
const CELL_SIZE = 30;
const LABEL_PADDING = 20;

// Example movement algorithm - defenders move up, attackers move down
const exampleAlgorithm = (state: GameState): GameState => {
  const newDefenders = state.defenders.map(p => ({
    ...p,
    y: Math.min(p.y + 1, GRID_HEIGHT - 1),
  }));
  
  const newAttackers = state.attackers.map(p => ({
    ...p,
    y: Math.max(p.y - 1, 0),
  }));
  
  return {
    defenders: newDefenders,
    attackers: newAttackers,
    turn: state.turn + 1,
  };
};

export default function GridGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [draggedPlayer, setDraggedPlayer] = useState<string | null>(null);
  const [lastClickTime, setLastClickTime] = useState<number>(0);
  const [lastClickedPlayer, setLastClickedPlayer] = useState<string | null>(null);
  const [playName, setPlayName] = useState<string>('');
  const [phaseLabel, setPhaseLabel] = useState<string>('');
  
  const {
    currentState,
    currentTurn,
    history,
    isPlaying,
    playSpeed,
    selectedPlayer,
    savedPlays,
    selectedPlayId,
    isPlayingPlay,
    stepForward,
    stepBackward,
    play,
    pause,
    reset,
    executeTurn,
    setPlaySpeed,
    selectPlayer,
    updatePlayerLabel,
    updatePlayerPosition,
    savePlay,
    selectPlay,
    deletePlay,
    executePlay,
    pausePlay,
    addPhase,
    deletePhase,
    jumpToPhase,
  } = useGridGame();

  // Auto-play functionality (for play execution)
  useEffect(() => {
    if (!isPlayingPlay) return;
    
    const interval = setInterval(() => {
      const state = useGridGame.getState();
      if (state.currentTurn >= state.history.length - 1) {
        state.pausePlay();
      } else {
        state.stepForward();
      }
    }, playSpeed);

    return () => clearInterval(interval);
  }, [isPlayingPlay, playSpeed]);

  // Keyboard input for labeling
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!selectedPlayer) {
        console.log('No player selected');
        return;
      }
      
      const validKeys = ['1', '2', '3', '5', '6', 'c', 'C'];
      console.log('Key pressed:', e.key, 'Valid:', validKeys.includes(e.key));
      
      if (validKeys.includes(e.key)) {
        console.log('Updating player label:', selectedPlayer, 'with:', e.key);
        updatePlayerLabel(selectedPlayer, e.key);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [selectedPlayer, updatePlayerLabel]);

  // Helper function to get player at position
  const getPlayerAtPosition = (gridX: number, gridY: number): Player | null => {
    const allPlayers = [...currentState.defenders, ...currentState.attackers];
    return allPlayers.find(p => p.x === gridX && p.y === gridY) || null;
  };

  // Convert canvas coordinates to grid coordinates
  const canvasToGrid = (canvasX: number, canvasY: number): { x: number, y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const x = canvasX - rect.left - LABEL_PADDING;
    const y = canvasY - rect.top - LABEL_PADDING;

    const gridX = Math.floor(x / CELL_SIZE);
    const gridY = GRID_HEIGHT - 1 - Math.floor(y / CELL_SIZE);

    if (gridX >= 0 && gridX < GRID_WIDTH && gridY >= 0 && gridY < GRID_HEIGHT) {
      return { x: gridX, y: gridY };
    }
    return null;
  };

  // Mouse event handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const gridPos = canvasToGrid(e.clientX, e.clientY);
    if (!gridPos) return;

    const player = getPlayerAtPosition(gridPos.x, gridPos.y);
    if (!player) return;

    // Check for double-click
    const currentTime = Date.now();
    const isDoubleClick = 
      currentTime - lastClickTime < 300 && 
      lastClickedPlayer === player.id;

    if (isDoubleClick) {
      // Double-click: select/deselect player
      if (selectedPlayer === player.id) {
        selectPlayer(null);
      } else {
        selectPlayer(player.id);
      }
    } else {
      // Single click: start dragging
      setDraggedPlayer(player.id);
    }

    setLastClickTime(currentTime);
    setLastClickedPlayer(player.id);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggedPlayer) return;

    const gridPos = canvasToGrid(e.clientX, e.clientY);
    if (!gridPos) return;

    updatePlayerPosition(draggedPlayer, gridPos.x, gridPos.y);
  };

  const handleMouseUp = () => {
    setDraggedPlayer(null);
  };

  // Play name input handler with sanitization
  const handlePlayNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 115);
    setPlayName(sanitized);
  };

  const handleSavePlay = () => {
    if (playName.trim()) {
      savePlay(playName);
      setPlayName('');
    }
  };

  const handleExecutePlay = () => {
    if (selectedPlayId) {
      executePlay();
    }
  };

  // Phase handlers
  const handlePhaseLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 115);
    setPhaseLabel(sanitized);
  };

  const handleAddPhase = () => {
    if (selectedPlayId && phaseLabel.trim()) {
      addPhase(selectedPlayId, phaseLabel, currentTurn);
      setPhaseLabel('');
    }
  };

  const currentPlay = savedPlays.find(p => p.id === selectedPlayId);
  const normalizedCurrentPlay = currentPlay ? { ...currentPlay, phases: currentPlay.phases || [] } : null;

  // Render grid
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Translate context to make room for labels
    ctx.save();
    ctx.translate(LABEL_PADDING, LABEL_PADDING);

    // Draw grid lines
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

    // Draw bottom goal (x: 7-9, y: 0-1) - y=0 is at canvas bottom
    // Canvas Y for grid y=0 is (GRID_HEIGHT - 1) * CELL_SIZE
    // Canvas Y for grid y=1 is (GRID_HEIGHT - 2) * CELL_SIZE
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(
      7 * CELL_SIZE,
      (GRID_HEIGHT - 2) * CELL_SIZE,
      3 * CELL_SIZE,
      2 * CELL_SIZE
    );

    // Draw top goal (x: 7-9, y: 25-26) - y=26 is at canvas top
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(
      7 * CELL_SIZE,
      0,
      3 * CELL_SIZE,
      2 * CELL_SIZE
    );

    // Draw defenders (X)
    currentState.defenders.forEach(player => {
      const canvasY = GRID_HEIGHT - player.y - 1;
      const isSelected = selectedPlayer === player.id;
      
      // Draw selection highlight
      if (isSelected) {
        ctx.strokeStyle = '#FFFF00';
        ctx.lineWidth = 3;
        ctx.strokeRect(
          player.x * CELL_SIZE + 2,
          canvasY * CELL_SIZE + 2,
          CELL_SIZE - 4,
          CELL_SIZE - 4
        );
      }
      
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(
        player.x * CELL_SIZE + 5,
        canvasY * CELL_SIZE + 5,
        CELL_SIZE - 10,
        CELL_SIZE - 10
      );
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const displayChar = player.displayChar || 'X';
      ctx.fillText(displayChar, player.x * CELL_SIZE + CELL_SIZE / 2, canvasY * CELL_SIZE + CELL_SIZE / 2);
      
      // Draw player ID below
      ctx.font = '8px Arial';
      ctx.fillText(player.id, player.x * CELL_SIZE + CELL_SIZE / 2, canvasY * CELL_SIZE + CELL_SIZE - 8);
    });

    // Draw attackers (O)
    currentState.attackers.forEach(player => {
      const canvasY = GRID_HEIGHT - player.y - 1;
      const isSelected = selectedPlayer === player.id;
      
      // Draw selection highlight
      if (isSelected) {
        ctx.strokeStyle = '#FFFF00';
        ctx.lineWidth = 3;
        ctx.strokeRect(
          player.x * CELL_SIZE + 2,
          canvasY * CELL_SIZE + 2,
          CELL_SIZE - 4,
          CELL_SIZE - 4
        );
      }
      
      ctx.fillStyle = '#10B981';
      ctx.fillRect(
        player.x * CELL_SIZE + 5,
        canvasY * CELL_SIZE + 5,
        CELL_SIZE - 10,
        CELL_SIZE - 10
      );
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const displayChar = player.displayChar || 'O';
      ctx.fillText(displayChar, player.x * CELL_SIZE + CELL_SIZE / 2, canvasY * CELL_SIZE + CELL_SIZE / 2);
      
      // Draw player ID below
      ctx.font = '8px Arial';
      ctx.fillText(player.id, player.x * CELL_SIZE + CELL_SIZE / 2, canvasY * CELL_SIZE + CELL_SIZE - 8);
    });

    ctx.restore();

    // Draw coordinate labels outside the translated area
    ctx.fillStyle = '#888';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    
    // X-axis labels (bottom)
    for (let x = 0; x < GRID_WIDTH; x++) {
      ctx.fillText(
        x.toString(),
        LABEL_PADDING + x * CELL_SIZE + CELL_SIZE / 2,
        LABEL_PADDING + GRID_HEIGHT * CELL_SIZE + 15
      );
    }
    
    // Y-axis labels (left side)
    ctx.textAlign = 'right';
    for (let y = 0; y < GRID_HEIGHT; y++) {
      const canvasY = GRID_HEIGHT - y - 1;
      ctx.fillText(
        y.toString(),
        LABEL_PADDING - 5,
        LABEL_PADDING + canvasY * CELL_SIZE + CELL_SIZE / 2
      );
    }

  }, [currentState, selectedPlayer]);

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4 text-white">
        <h1 className="text-2xl font-bold mb-2">Turn-Based Grid Game</h1>
        <div className="flex flex-wrap gap-4 text-sm text-gray-400">
          <span>Grid: {GRID_WIDTH} × {GRID_HEIGHT} units | Origin (0,0) at bottom-left</span>
          <span>Turn: {currentTurn} / {history.length - 1}</span>
        </div>
        {selectedPlayer && (
          <p className="text-sm text-yellow-400 font-bold mt-2">
            Selected: {selectedPlayer} - Press 1,2,3,5,6,c to change display character
          </p>
        )}
        {!selectedPlayer && (
          <p className="text-sm text-gray-500 mt-2">
            Click & drag to move | Double-click to select, then press keys to change character
          </p>
        )}
      </div>

      {/* Main Content - Sidebar + Game */}
      <div className="flex flex-col lg:flex-row lg:min-h-[calc(100vh-140px)]">
        {/* Sidebar - Admin Controls */}
        <div className="w-full lg:w-96 bg-gray-800 overflow-y-auto p-4 space-y-4 lg:max-h-[calc(100vh-140px)]">
          
          {/* Play Management */}
          <div className="bg-gray-700 p-4 rounded-lg">
            <h3 className="text-white font-bold mb-3">Saved Plays</h3>
        
        {/* Save New Play */}
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={playName}
            onChange={handlePlayNameChange}
            placeholder="Enter play name (letters only)"
            className="flex-1 px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            maxLength={115}
          />
          <button
            onClick={handleSavePlay}
            disabled={!playName.trim()}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            Save Play
          </button>
        </div>

        {/* Select and Execute Play */}
        <div className="flex gap-2 items-center">
          <select
            value={selectedPlayId || ''}
            onChange={(e) => selectPlay(e.target.value || null)}
            className="flex-1 px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
          >
            <option value="">Select a play...</option>
            {savedPlays.map(play => (
              <option key={play.id} value={play.id}>
                {play.name} ({play.steps.length} steps)
              </option>
            ))}
          </select>
          
          <button
            onClick={handleExecutePlay}
            disabled={!selectedPlayId || isPlayingPlay}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            Execute Play
          </button>
          
          {isPlayingPlay ? (
            <button
              onClick={pausePlay}
              className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
            >
              Pause
            </button>
          ) : null}
          
          {selectedPlayId && (
            <button
              onClick={() => {
                if (confirm('Delete this play?')) {
                  deletePlay(selectedPlayId);
                }
              }}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Delete
            </button>
          )}
        </div>

        {savedPlays.length === 0 && (
          <p className="text-gray-400 text-sm mt-2">
            No saved plays. Arrange players and use the timeline, then save as a play.
          </p>
        )}

            {isPlayingPlay && selectedPlayId && (
              <div className="mt-3 text-white text-sm">
                <p>Playing: {savedPlays.find(p => p.id === selectedPlayId)?.name}</p>
                <p>Step {currentTurn + 1} of {history.length}</p>
              </div>
            )}
          </div>

          {/* Phase Management */}
          {selectedPlayId && normalizedCurrentPlay && (
            <div className="bg-gray-700 p-4 rounded-lg">
          <h3 className="text-white font-bold mb-3">Phases for: {normalizedCurrentPlay.name}</h3>
          
          {/* Add New Phase */}
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={phaseLabel}
              onChange={handlePhaseLabelChange}
              placeholder="Phase label (letters only)"
              className="flex-1 px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
              maxLength={115}
            />
            <button
              onClick={handleAddPhase}
              disabled={!phaseLabel.trim()}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              Add Phase at Step {currentTurn + 1}
            </button>
          </div>

          {/* Select Phase */}
          {normalizedCurrentPlay.phases.length > 0 && (
            <div className="flex gap-2 items-center mb-2">
              <select
                onChange={(e) => e.target.value && jumpToPhase(e.target.value)}
                className="flex-1 px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
                defaultValue=""
              >
                <option value="">Jump to phase...</option>
                {normalizedCurrentPlay.phases
                  .sort((a, b) => a.stepIndex - b.stepIndex)
                  .map(phase => (
                    <option key={phase.id} value={phase.id}>
                      {phase.label} (Step {phase.stepIndex + 1})
                    </option>
                  ))}
              </select>
            </div>
          )}

          {/* Display Phases */}
          {normalizedCurrentPlay.phases.length > 0 ? (
            <div className="space-y-1 mt-2">
              <p className="text-gray-400 text-sm">Saved Phases:</p>
              {normalizedCurrentPlay.phases
                .sort((a, b) => a.stepIndex - b.stepIndex)
                .map(phase => (
                  <div 
                    key={phase.id} 
                    className="flex justify-between items-center bg-gray-700 px-3 py-2 rounded text-white text-sm"
                  >
                    <span>{phase.label} - Step {phase.stepIndex + 1}</span>
                    <button
                      onClick={() => {
                        if (confirm(`Delete phase "${phase.label}"?`)) {
                          deletePhase(selectedPlayId, phase.id);
                        }
                      }}
                      className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-xs"
                    >
                      Delete
                    </button>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">
              No phases yet. Navigate to a step and add a phase label.
            </p>
          )}
            </div>
          )}
          
          {/* Playback Controls */}
          <div className="bg-gray-700 p-4 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={stepBackward}
            disabled={currentTurn === 0}
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-blue-700"
          >
            ⏮ Step Back
          </button>
          
          <button
            onClick={stepForward}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Step Forward ⏭
          </button>
          
          <button
            onClick={reset}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            🔄 Reset
          </button>
        </div>
        
        <div className="flex items-center gap-2 text-white text-sm">
          <label>Speed:</label>
          <input
            type="range"
            min="100"
            max="2000"
            step="100"
            value={playSpeed}
            onChange={(e) => setPlaySpeed(Number(e.target.value))}
            className="w-32"
          />
            <span>{playSpeed}ms</span>
          </div>
          </div>

          {/* Player Lists */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-700 p-4 rounded">
              <h3 className="font-bold mb-2 text-red-400">Defenders (X)</h3>
              <div className="text-xs space-y-1 font-mono text-white">
                {currentState.defenders.map(d => (
                  <div 
                    key={d.id} 
                    className={`flex justify-between ${selectedPlayer === d.id ? 'text-yellow-400 font-bold' : ''}`}
                  >
                    <span>{d.id} [{d.displayChar || 'X'}]:</span>
                    <span>({d.x}, {d.y})</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-gray-700 p-4 rounded">
              <h3 className="font-bold mb-2 text-green-400">Attackers (O)</h3>
              <div className="text-xs space-y-1 font-mono text-white">
                {currentState.attackers.map(a => (
                  <div 
                    key={a.id}
                    className={`flex justify-between ${selectedPlayer === a.id ? 'text-yellow-400 font-bold' : ''}`}
                  >
                    <span>{a.id} [{a.displayChar || 'O'}]:</span>
                    <span>({a.x}, {a.y})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
        {/* End Sidebar */}

        {/* Game Canvas - Right Side */}
        <div className="w-full lg:flex-1 overflow-auto p-4 bg-gray-900 flex items-start justify-center min-h-[600px]">
          <div className="relative bg-black p-4 rounded-lg">
        <canvas
          ref={canvasRef}
          width={GRID_WIDTH * CELL_SIZE + LABEL_PADDING * 2}
          height={GRID_HEIGHT * CELL_SIZE + LABEL_PADDING * 2}
          className="border border-gray-700 cursor-pointer"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          />
          </div>
        </div>
        {/* End Canvas */}

      </div>
      {/* End Main Content */}
      
      {/* Footer */}
      <div className="bg-gray-800 border-t border-gray-700 p-6 text-center">
        <p className="text-gray-400 text-sm">WATER POLO GAME 2025</p>
      </div>
    </div>
  );
}
