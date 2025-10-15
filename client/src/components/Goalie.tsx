import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useWaterPolo } from "../lib/stores/useWaterPolo";

interface GoalieProps {
  position: number; // 1, 2, or 3
}

export default function Goalie({ position }: GoalieProps) {
  const goalieRef = useRef<THREE.Group>(null);
  const { goaliePosition } = useWaterPolo();

  // Position and animation based on goalie stance
  const getGoalieTransform = (pos: number) => {
    switch (pos) {
      case 1: // Vertical stance - blocks 1, 3, 5
        return {
          position: [0, 1.2, -8.5] as [number, number, number],
          scale: [1, 1.4, 1] as [number, number, number],
          color: "#FF6B6B"
        };
      case 2: // Low stance - blocks 1, 2, 4, 5 (not skips or 3)
        return {
          position: [0, 0.8, -8.5] as [number, number, number],
          scale: [1.6, 0.8, 1] as [number, number, number],
          color: "#4ECDC4"
        };
      case 3: // Out of goal - blocks everything
        return {
          position: [0, 1, -7] as [number, number, number],
          scale: [1.2, 1.2, 1.2] as [number, number, number],
          color: "#45B7D1"
        };
      default:
        return {
          position: [0, 1, -8.5] as [number, number, number],
          scale: [1, 1, 1] as [number, number, number],
          color: "#FF6B6B"
        };
    }
  };

  const transform = getGoalieTransform(goaliePosition);

  useEffect(() => {
    if (goalieRef.current) {
      // Animate goalie position change
      const targetPos = new THREE.Vector3(...transform.position);
      const targetScale = new THREE.Vector3(...transform.scale);
      
      // Simple lerp animation
      const animate = () => {
        if (!goalieRef.current) return;
        
        goalieRef.current.position.lerp(targetPos, 0.1);
        goalieRef.current.scale.lerp(targetScale, 0.1);
        
        if (goalieRef.current.position.distanceTo(targetPos) > 0.01) {
          requestAnimationFrame(animate);
        }
      };
      animate();
    }
  }, [goaliePosition]);

  return (
    <group ref={goalieRef} position={transform.position} scale={transform.scale}>
      {/* Goalie body */}
      <mesh castShadow>
        <boxGeometry args={[0.8, 1.6, 0.4]} />
        <meshLambertMaterial color={transform.color} />
      </mesh>
      
      {/* Goalie head */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <sphereGeometry args={[0.3]} />
        <meshLambertMaterial color="#F5C6A5" />
      </mesh>
      
      {/* Arms spread for blocking */}
      <mesh position={[-0.8, 0.4, 0]} rotation={[0, 0, Math.PI / 3]} castShadow>
        <boxGeometry args={[0.2, 0.8, 0.2]} />
        <meshLambertMaterial color="#F5C6A5" />
      </mesh>
      
      <mesh position={[0.8, 0.4, 0]} rotation={[0, 0, -Math.PI / 3]} castShadow>
        <boxGeometry args={[0.2, 0.8, 0.2]} />
        <meshLambertMaterial color="#F5C6A5" />
      </mesh>
      
      {/* Goalie cap */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.1]} />
        <meshLambertMaterial color="#000000" />
      </mesh>
    </group>
  );
}
