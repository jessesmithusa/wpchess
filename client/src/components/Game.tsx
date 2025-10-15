import { useFrame } from "@react-three/fiber";
import { useState, useRef, useCallback } from "react";
import * as THREE from "three";
import Player from "./Player";
import Goal from "./Goal";
import Goalie from "./Goalie";
import Ball from "./Ball";
import Water from "./Water";
import TrajectoryLine from "./TrajectoryLine";
import { useWaterPolo } from "../lib/stores/useWaterPolo";
import { calculateTrajectory, checkWaterSkip } from "../lib/physics";

export default function Game() {
  const {
    gameState,
    shootingPower,
    shootingAngle,
    ballPosition,
    ballVelocity,
    goaliePosition,
    score,
    startShooting,
    updateShooting,
    releaseBall,
    updateBall,
    resetBall,
    nextRound,
  } = useWaterPolo();

  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<THREE.Vector2>(new THREE.Vector2());
  const canvasRef = useRef<HTMLCanvasElement>();

  // Handle mouse/touch input
  const handlePointerDown = useCallback((event: PointerEvent) => {
    event.preventDefault();
    setIsDragging(true);
    const rect = (event.target as HTMLCanvasElement).getBoundingClientRect();
    setDragStart(new THREE.Vector2(
      (event.clientX - rect.left) / rect.width * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    ));
    startShooting();
  }, [startShooting]);

  const handlePointerMove = useCallback((event: PointerEvent) => {
    if (!isDragging) return;
    
    event.preventDefault();
    const rect = (event.target as HTMLCanvasElement).getBoundingClientRect();
    const currentPos = new THREE.Vector2(
      (event.clientX - rect.left) / rect.width * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    
    const dragDistance = dragStart.distanceTo(currentPos);
    const dragDirection = currentPos.clone().sub(dragStart).normalize();
    
    // Update shooting parameters
    const power = Math.min(dragDistance * 3, 1);
    const angle = Math.atan2(dragDirection.y, dragDirection.x);
    
    updateShooting(power, angle);
  }, [isDragging, dragStart, updateShooting]);

  const handlePointerUp = useCallback((event: PointerEvent) => {
    if (!isDragging) return;
    
    event.preventDefault();
    setIsDragging(false);
    releaseBall();
  }, [isDragging, releaseBall]);

  // Set up event listeners
  useFrame(() => {
    const canvas = document.querySelector('canvas');
    if (canvas && !canvasRef.current) {
      canvasRef.current = canvas;
      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerup', handlePointerUp);
      canvas.style.touchAction = 'none';
    }
  });

  // Game loop
  useFrame((state, delta) => {
    if (gameState === 'shooting') {
      const newPos = ballPosition.clone().add(ballVelocity.clone().multiplyScalar(delta));
      const newVel = ballVelocity.clone();
      
      // Apply gravity
      newVel.y -= 9.81 * delta;
      
      // Check water collision and skip
      if (newPos.y <= 0.1 && ballVelocity.y < 0) {
        const skipResult = checkWaterSkip(newPos, newVel);
        if (skipResult.skip) {
          newPos.y = 0.1;
          newVel.y = Math.abs(newVel.y) * 0.6; // Reduce bounce
          newVel.x *= 0.8; // Reduce horizontal velocity
          newVel.z *= 0.8;
        }
      }
      
      // Check goal collision (simplified)
      if (newPos.z <= -8 && newPos.z >= -10) {
        if (newPos.x >= -2.5 && newPos.x <= 2.5 && newPos.y >= 0 && newPos.y <= 2) {
          // Goal scored!
          useWaterPolo.setState({ gameState: 'goal', score: score + 1 });
          setTimeout(() => {
            resetBall();
            nextRound();
          }, 2000);
          return;
        }
      }
      
      // Check out of bounds
      if (newPos.z < -12 || newPos.x < -10 || newPos.x > 10 || newPos.y < -2) {
        useWaterPolo.setState({ gameState: 'miss' });
        setTimeout(() => {
          resetBall();
          nextRound();
        }, 1000);
        return;
      }
      
      updateBall(newPos, newVel);
    }
  });

  return (
    <group>
      {/* Water surface */}
      <Water />
      
      {/* Goal */}
      <Goal />
      
      {/* Goalie */}
      <Goalie position={goaliePosition} />
      
      {/* Player */}
      <Player />
      
      {/* Ball */}
      <Ball />
      
      {/* Trajectory line when aiming */}
      {gameState === 'aiming' && (
        <TrajectoryLine power={shootingPower} angle={shootingAngle} />
      )}
    </group>
  );
}
