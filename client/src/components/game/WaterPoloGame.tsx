import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import Player from "./Player";
import Goal from "./Goal";
import Goalie from "./Goalie";
import Ball from "./Ball";
import TrajectoryLine from "./TrajectoryLine";
import WaterSurface from "./WaterSurface";
import { useWaterPolo } from "../../lib/stores/useWaterPolo";

export default function WaterPoloGame() {
  const groupRef = useRef<THREE.Group>(null);
  const { updateGameState } = useWaterPolo();

  useFrame((state, delta) => {
    // Update game logic here
    updateGameState(delta);
  });

  return (
    <group ref={groupRef}>
      {/* Water surface */}
      <WaterSurface />
      
      {/* Goal positioned at the far end */}
      <Goal position={[0, 1, -15]} />
      
      {/* Goalie in front of the goal */}
      <Goalie position={[0, 0.5, -13]} />
      
      {/* Player in front left position */}
      <Player position={[-3, 0.5, 8]} />
      
      {/* Ball */}
      <Ball />
      
      {/* Trajectory line when aiming */}
      <TrajectoryLine />
    </group>
  );
}
