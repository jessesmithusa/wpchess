import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useWaterPolo } from "../../lib/stores/useWaterPolo";

interface PlayerProps {
  position: [number, number, number];
}

export default function Player({ position }: PlayerProps) {
  const playerRef = useRef<THREE.Group>(null);
  const armRef = useRef<THREE.Group>(null);
  const { isAiming, aimPower, ballInFlight } = useWaterPolo();

  useFrame(() => {
    if (armRef.current && isAiming) {
      // Animate arm based on pull-back amount
      const pullBack = aimPower;
      armRef.current.rotation.z = -pullBack * 0.5;
      armRef.current.position.x = -pullBack * 0.3;
    }
  });

  return (
    <group ref={playerRef} position={position}>
      {/* Player body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.6, 1.2, 0.4]} />
        <meshLambertMaterial color="#8B4513" />
      </mesh>
      
      {/* Player head */}
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.3]} />
        <meshLambertMaterial color="#FDBCB4" />
      </mesh>
      
      {/* Right arm (throwing arm) */}
      <group ref={armRef} position={[0.4, 0.3, 0]}>
        <mesh position={[0.3, 0, 0]}>
          <boxGeometry args={[0.6, 0.2, 0.2]} />
          <meshLambertMaterial color="#FDBCB4" />
        </mesh>
        
        {/* Hand holding ball when not shooting */}
        {!ballInFlight && (
          <mesh position={[0.7, 0, 0]}>
            <sphereGeometry args={[0.1]} />
            <meshLambertMaterial color="#FFD700" />
          </mesh>
        )}
      </group>
      
      {/* Left arm */}
      <mesh position={[-0.4, 0.3, 0]}>
        <boxGeometry args={[0.6, 0.2, 0.2]} />
        <meshLambertMaterial color="#FDBCB4" />
      </mesh>
    </group>
  );
}
