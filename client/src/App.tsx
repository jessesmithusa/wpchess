import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import "@fontsource/inter";
import WaterPoloGame from "./components/game/WaterPoloGame";
import GameUI from "./components/game/GameUI";

// Main App component
function App() {
  const [showCanvas, setShowCanvas] = useState(false);

  // Show the canvas once everything is loaded
  useEffect(() => {
    setShowCanvas(true);
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {showCanvas && (
        <>
          <Canvas
            camera={{
              position: [0, 3, 12],
              fov: 45,
              near: 0.1,
              far: 1000
            }}
            gl={{
              antialias: false,
              alpha: true,
              powerPreference: "high-performance",
              failIfMajorPerformanceCaveat: false
            }}
            dpr={[1, 2]}
          >
            <color attach="background" args={["#87CEEB"]} />

            {/* Lighting */}
            <ambientLight intensity={0.6} />
            <directionalLight 
              position={[10, 10, 5]} 
              intensity={0.8}
            />

            <Suspense fallback={null}>
              <WaterPoloGame />
            </Suspense>
          </Canvas>
          <GameUI />
        </>
      )}
    </div>
  );
}

export default App;
