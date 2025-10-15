import { useWaterPolo } from "../../lib/stores/useWaterPolo";

export default function GameUI() {
  const { score, goals, isAiming, aimPower, goaliePosition, lastShotResult, resetGame, changeGoaliePosition } = useWaterPolo();

  return (
    <div className="fixed inset-0 pointer-events-none">
      {/* Top UI */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-auto">
        <div className="bg-black bg-opacity-70 text-white p-3 rounded-lg">
          <div className="text-lg font-bold">Water Polo Shooter</div>
          <div className="text-sm">Score: {score}</div>
          <div className="text-sm">Goals: {goals}</div>
        </div>
        
        <div className="bg-black bg-opacity-70 text-white p-3 rounded-lg">
          <div className="text-sm mb-2">Goalie Position: {goaliePosition}</div>
          <div className="flex gap-2">
            {[1, 2, 3].map((pos) => (
              <button
                key={pos}
                onClick={() => changeGoaliePosition(pos as 1 | 2 | 3)}
                className={`px-3 py-1 rounded ${
                  goaliePosition === pos 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-600 text-gray-200'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Shooting zones overlay */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-80 h-48 border-2 border-white border-opacity-30 rounded">
          {/* Zone indicators */}
          <div className="absolute top-0 left-0 w-1/3 h-1/2 border border-white border-opacity-20 flex items-center justify-center text-white text-xs">
            Zone 2
          </div>
          <div className="absolute top-0 left-1/3 w-1/3 h-1/2 border border-white border-opacity-20 flex items-center justify-center text-white text-xs">
            Zone 3
          </div>
          <div className="absolute top-0 right-0 w-1/3 h-1/2 border border-white border-opacity-20 flex items-center justify-center text-white text-xs">
            Zone 4
          </div>
          <div className="absolute bottom-0 left-0 w-1/3 h-1/2 border border-white border-opacity-20 flex items-center justify-center text-white text-xs">
            Zone 1
          </div>
          <div className="absolute bottom-0 right-0 w-1/3 h-1/2 border border-white border-opacity-20 flex items-center justify-center text-white text-xs">
            Zone 5
          </div>
        </div>
      </div>

      {/* Bottom UI */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-auto">
        <div className="bg-black bg-opacity-70 text-white p-3 rounded-lg">
          <div className="text-sm">Pull back and release to shoot!</div>
          {isAiming && (
            <div className="text-sm">Power: {Math.round(aimPower * 100)}%</div>
          )}
        </div>
        
        <button
          onClick={resetGame}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
        >
          Reset
        </button>
      </div>

      {/* Game result overlay */}
      {lastShotResult && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center pointer-events-auto">
          <div className="bg-white p-6 rounded-lg text-center">
            <div className="text-2xl font-bold mb-2">
              {lastShotResult === 'goal' ? '🏆 GOAL!' : 
               lastShotResult === 'blocked' ? '🚫 BLOCKED!' : 
               lastShotResult === 'skip_goal' ? '🌊 SKIP GOAL!' : '😞 MISS!'}
            </div>
            <button
              onClick={() => useWaterPolo.setState({ lastShotResult: null })}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
