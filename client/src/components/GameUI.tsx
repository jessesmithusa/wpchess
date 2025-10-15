import { useWaterPolo } from "../lib/stores/useWaterPolo";

export default function GameUI() {
  const { gameState, score, goaliePosition, nextRound, resetGame } = useWaterPolo();

  const getGoaliePositionText = (pos: number) => {
    switch (pos) {
      case 1: return "Vertical (Blocks: 1,3,5)";
      case 2: return "Low Stance (Blocks: 1,2,4,5)";
      case 3: return "Out of Goal (Blocks: All)";
      default: return "Unknown";
    }
  };

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
      {/* Score and status */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-70 text-white p-4 rounded-lg pointer-events-auto">
        <h2 className="text-xl font-bold mb-2">Water Polo Shooting</h2>
        <p className="text-lg">Score: {score}</p>
        <p className="text-sm">Goalie: {getGoaliePositionText(goaliePosition)}</p>
        <p className="text-xs mt-2">
          {gameState === 'ready' && "Click and drag to aim, release to shoot"}
          {gameState === 'aiming' && "Aiming... Release to shoot"}
          {gameState === 'shooting' && "Ball in flight..."}
          {gameState === 'goal' && "GOAL! 🎉"}
          {gameState === 'miss' && "Missed! Try again"}
        </p>
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white p-4 rounded-lg pointer-events-auto max-w-sm">
        <h3 className="font-bold mb-2">Shooting Zones:</h3>
        <p className="text-xs mb-1">1. Bottom Left</p>
        <p className="text-xs mb-1">2. Top Left</p>
        <p className="text-xs mb-1">3. Over Goalie</p>
        <p className="text-xs mb-1">4. Top Right</p>
        <p className="text-xs mb-1">5. Bottom Right</p>
        <p className="text-xs mt-2 font-semibold">
          Tip: Underpowered shots to zones 1 or 5 will skip on water to zones 2 or 4!
        </p>
      </div>

      {/* Game over screen */}
      {(gameState === 'goal' || gameState === 'miss') && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-80 text-white p-8 rounded-lg text-center pointer-events-auto">
          <h2 className="text-2xl font-bold mb-4">
            {gameState === 'goal' ? 'GOAL!' : 'MISSED!'}
          </h2>
          <p className="mb-4">Score: {score}</p>
          <button
            onClick={nextRound}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded mr-2"
          >
            Next Round
          </button>
          <button
            onClick={resetGame}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded"
          >
            Reset Game
          </button>
        </div>
      )}
    </div>
  );
}
