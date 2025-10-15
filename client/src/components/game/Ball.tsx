import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useWaterPolo } from "../../lib/stores/useWaterPolo";

export default function Ball() {
  const ballRef = useRef<THREE.Mesh>(null);
  const { ball, ballInFlight } = useWaterPolo();

  useFrame((state, delta) => {
    if (ballRef.current && ballInFlight) {
      // Update ball position based on physics
      ballRef.current.position.set(ball.position.x, ball.position.y, ball.position.z);
      
      // Rotate ball for visual effect
      ballRef.current.rotation.x += delta * 5;
      ballRef.current.rotation.z += delta * 3;
    }
  });

  // Don't render ball if it's in the player's hand
  if (!ballInFlight) {
    return null;
  }

  return (
    <mesh ref={ballRef}>
      <sphereGeometry args={[0.15]} />
      <meshLambertMaterial color="#FFD700" />
    </mesh>
  );
}
