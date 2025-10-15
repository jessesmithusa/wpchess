import { useMemo } from "react";
import * as THREE from "three";
import { calculateTrajectory } from "../lib/physics";

interface TrajectoryLineProps {
  power: number;
  angle: number;
}

export default function TrajectoryLine({ power, angle }: TrajectoryLineProps) {
  const points = useMemo(() => {
    const trajectory = calculateTrajectory(
      new THREE.Vector3(-5.2, 1.2, 2), // Start from player's hand
      power,
      angle
    );
    
    return trajectory.map(point => new THREE.Vector3(point.x, point.y, point.z));
  }, [power, angle]);

  const lineGeometry = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [points]);

  return (
    <line geometry={lineGeometry}>
      <lineDashedMaterial
        color="#FF0000"
        linewidth={3}
        dashSize={0.1}
        gapSize={0.1}
        transparent
        opacity={0.8}
      />
    </line>
  );
}
