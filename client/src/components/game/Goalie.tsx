import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useWaterPolo } from "../../lib/stores/useWaterPolo";

interface GoalieProps {
  position: [number, number, number];
}

export default function Goalie({ position }: GoalieProps) {
  const goalieRef = useRef<THREE.Group>(null);
  const { goaliePosition } = useWaterPolo();

  useFrame(() => {
    if (goalieRef.current) {
      // Position goalie based on current position state
      switch (goaliePosition) {
        case 1: // Vertical position
          goalieRef.current.position.y = position[1];
          goalieRef.current.position.x = position[0];
          goalieRef.current.scale.set(1, 1.2, 1);
          break;
        case 2: // Lower position
          goalieRef.current.position.y = position[1] - 0.3;
          goalieRef.current.position.x = position[0];
          goalieRef.current.scale.set(1.2, 0.8, 1);
          break;
        case 3: // Out of goal
          goalieRef.current.position.y = position[1];
          goalieRef.current.position.x = position[0];
          goalieRef.current.position.z = position[2] + 2;
          goalieRef.current.scale.set(1.5, 1, 1);
          break;
      }
    }
  });

  return (
    <group ref={goalieRef} position={position}>
      {/* Goalie body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.7, 1.4, 0.4]} />
        <meshLambertMaterial color="#FF4444" />
      </mesh>
      
      {/* Goalie head */}
      <mesh position={[0, 0.9, 0]}>
        <sphereGeometry args={[0.3]} />
        <meshLambertMaterial color="#FDBCB4" />
      </mesh>
      
      {/* Left arm */}
      <mesh position={[-0.5, 0.3, 0]}>
        <boxGeometry args={[0.6, 0.2, 0.2]} />
        <meshLambertMaterial color="#FDBCB4" />
      </mesh>
      
      {/* Right arm */}
      <mesh position={[0.5, 0.3, 0]}>
        <boxGeometry args={[0.6, 0.2, 0.2]} />
        <meshLambertMaterial color="#FDBCB4" />
      </mesh>
      
      {/* Goalie cap */}
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.35]} />
        <meshLambertMaterial color="#0000FF" />
      </mesh>
    </group>
  );
}
