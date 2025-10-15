import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useWaterPolo } from "../../lib/stores/useWaterPolo";
import { calculateTrajectory } from "../../lib/gameUtils";

export default function TrajectoryLine() {
  const lineRef = useRef<THREE.Line>(null);
  const { ball, isAiming, aimPower, aimDirection } = useWaterPolo();

  useFrame(() => {
    if (lineRef.current && isAiming && aimPower > 0) {
      // Calculate trajectory points
      const trajectory = calculateTrajectory(
        ball.position,
        aimDirection,
        aimPower
      );
      
      // Update line geometry
      const points = trajectory.map(point => new THREE.Vector3(point.x, point.y, point.z));
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      lineRef.current.geometry = geometry;
    }
  });

  if (!isAiming || aimPower === 0) {
    return null;
  }

  return (
    <line ref={lineRef}>
      <bufferGeometry />
      <lineDashedMaterial 
        color="#FF0000" 
        dashSize={0.2} 
        gapSize={0.1}
        linewidth={3}
      />
    </line>
  );
}
