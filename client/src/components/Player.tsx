import { useRef } from "react";
import * as THREE from "three";

export default function Player() {
  const playerRef = useRef<THREE.Mesh>(null);

  return (
    <group position={[-6, 0.5, 2]}>
      {/* Player body */}
      <mesh ref={playerRef} castShadow>
        <boxGeometry args={[0.8, 1.6, 0.4]} />
        <meshLambertMaterial color="#4A90E2" />
      </mesh>
      
      {/* Player head */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <sphereGeometry args={[0.3]} />
        <meshLambertMaterial color="#F5C6A5" />
      </mesh>
      
      {/* Right arm holding position */}
      <mesh position={[0.6, 0.4, 0]} rotation={[0, 0, -Math.PI / 4]} castShadow>
        <boxGeometry args={[0.2, 0.8, 0.2]} />
        <meshLambertMaterial color="#F5C6A5" />
      </mesh>
      
      {/* Left arm */}
      <mesh position={[-0.6, 0.4, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
        <boxGeometry args={[0.2, 0.8, 0.2]} />
        <meshLambertMaterial color="#F5C6A5" />
      </mesh>
    </group>
  );
}
