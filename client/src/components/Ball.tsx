import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useWaterPolo } from "../lib/stores/useWaterPolo";

export default function Ball() {
  const ballRef = useRef<THREE.Mesh>(null);
  const { gameState, ballPosition } = useWaterPolo();

  useEffect(() => {
    if (ballRef.current) {
      ballRef.current.position.copy(ballPosition);
    }
  }, [ballPosition]);

  // Don't render ball when it's being held
  if (gameState === 'ready' || gameState === 'aiming') {
    return (
      <mesh position={[-5.2, 1.2, 2]} castShadow>
        <sphereGeometry args={[0.15]} />
        <meshLambertMaterial color="#FFFF00" />
      </mesh>
    );
  }

  return (
    <mesh ref={ballRef} castShadow>
      <sphereGeometry args={[0.15]} />
      <meshLambertMaterial color="#FFFF00" />
    </mesh>
  );
}
