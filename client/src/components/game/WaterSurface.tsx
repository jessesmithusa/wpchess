import { useTexture } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

export default function WaterSurface() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Use existing texture or create a blue water-like material
  const grassTexture = useTexture("/textures/grass.png");

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle water animation
      meshRef.current.material.color.setHex(0x4A90E2);
    }
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
      <planeGeometry args={[50, 50]} />
      <meshLambertMaterial 
        color="#4A90E2" 
        transparent 
        opacity={0.8}
      />
    </mesh>
  );
}
