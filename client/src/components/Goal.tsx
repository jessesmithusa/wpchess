import { useRef } from "react";
import * as THREE from "three";

export default function Goal() {
  const goalRef = useRef<THREE.Group>(null);

  return (
    <group ref={goalRef} position={[0, 1, -9]}>
      {/* Goal frame - 5 units wide, 2 units high */}
      {/* Left post */}
      <mesh position={[-2.5, 0, 0]} castShadow>
        <boxGeometry args={[0.2, 2, 0.2]} />
        <meshLambertMaterial color="#FFFFFF" />
      </mesh>
      
      {/* Right post */}
      <mesh position={[2.5, 0, 0]} castShadow>
        <boxGeometry args={[0.2, 2, 0.2]} />
        <meshLambertMaterial color="#FFFFFF" />
      </mesh>
      
      {/* Top bar */}
      <mesh position={[0, 1, 0]} castShadow>
        <boxGeometry args={[5, 0.2, 0.2]} />
        <meshLambertMaterial color="#FFFFFF" />
      </mesh>
      
      {/* Net visualization (simplified) */}
      <mesh position={[0, 0.5, 0.5]}>
        <planeGeometry args={[5, 2]} />
        <meshLambertMaterial color="#CCCCCC" opacity={0.3} transparent />
      </mesh>
      
      {/* Zone markers (invisible but useful for debugging) */}
      {/* Zone 1: Bottom Left */}
      <mesh position={[-1.25, 0.25, -0.1]} visible={false}>
        <boxGeometry args={[1.25, 0.5, 0.1]} />
        <meshBasicMaterial color="#FF0000" />
      </mesh>
      
      {/* Zone 2: Top Left */}
      <mesh position={[-1.25, 1.25, -0.1]} visible={false}>
        <boxGeometry args={[1.25, 0.5, 0.1]} />
        <meshBasicMaterial color="#00FF00" />
      </mesh>
      
      {/* Zone 3: Center Top */}
      <mesh position={[0, 1.5, -0.1]} visible={false}>
        <boxGeometry args={[2.5, 0.5, 0.1]} />
        <meshBasicMaterial color="#0000FF" />
      </mesh>
      
      {/* Zone 4: Top Right */}
      <mesh position={[1.25, 1.25, -0.1]} visible={false}>
        <boxGeometry args={[1.25, 0.5, 0.1]} />
        <meshBasicMaterial color="#FFFF00" />
      </mesh>
      
      {/* Zone 5: Bottom Right */}
      <mesh position={[1.25, 0.25, -0.1]} visible={false}>
        <boxGeometry args={[1.25, 0.5, 0.1]} />
        <meshBasicMaterial color="#FF00FF" />
      </mesh>
    </group>
  );
}
