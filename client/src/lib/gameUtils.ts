import * as THREE from "three";

export interface TrajectoryPoint {
  x: number;
  y: number;
  z: number;
}

export function calculateTrajectory(
  startPosition: THREE.Vector3,
  direction: THREE.Vector3,
  power: number,
  steps: number = 50
): TrajectoryPoint[] {
  const points: TrajectoryPoint[] = [];
  const velocity = direction.clone().multiplyScalar(power * 20);
  const position = startPosition.clone();
  const dt = 0.1;
  
  for (let i = 0; i < steps; i++) {
    points.push({
      x: position.x,
      y: position.y,
      z: position.z
    });
    
    // Apply physics
    velocity.y -= 9.8 * dt; // gravity
    position.add(velocity.clone().multiplyScalar(dt));
    
    // Stop if we hit the goal area or go too far
    if (position.z <= -15 || position.z < -20) {
      break;
    }
    
    // Handle water bounce
    if (position.y <= 0 && velocity.y < 0) {
      velocity.y = Math.abs(velocity.y) * 0.6;
      position.y = 0.1;
    }
  }
  
  return points;
}

export function getShootingZone(position: THREE.Vector3): 1 | 2 | 3 | 4 | 5 {
  // Determine zone based on position relative to goal
  if (position.x <= -1.25) {
    return position.y > 0 ? 2 : 1; // Left side
  } else if (position.x >= 1.25) {
    return position.y > 0 ? 4 : 5; // Right side
  } else {
    return 3; // Center (over goalie)
  }
}

export function isWaterSkip(startPower: number, targetZone: 1 | 5): boolean {
  // If shooting to zones 1 or 5 with insufficient power, it will skip
  return startPower < 0.7 && (targetZone === 1 || targetZone === 5);
}

export function calculateSkipTarget(originalZone: 1 | 5): 2 | 4 {
  // Zone 1 (bottom left) skips to zone 2 (top left)
  // Zone 5 (bottom right) skips to zone 4 (top right)
  return originalZone === 1 ? 2 : 4;
}
