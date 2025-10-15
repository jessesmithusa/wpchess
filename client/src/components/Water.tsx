import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

export default function Water() {
  const waterRef = useRef<THREE.Mesh>(null);
  const waterTexture = useTexture("/textures/water.jpg");

  // Animate water
  useFrame((state) => {
    if (waterRef.current) {
      waterRef.current.material.map.offset.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.01;
      waterRef.current.material.map.offset.y = Math.cos(state.clock.elapsedTime * 0.3) * 0.01;
    }
  });

  // Configure texture
  waterTexture.wrapS = THREE.RepeatWrapping;
  waterTexture.wrapT = THREE.RepeatWrapping;
  waterTexture.repeat.set(4, 4);

  return (
    <mesh ref={waterRef} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[30, 20]} />
      <meshLambertMaterial
        map={waterTexture}
        transparent
        opacity={0.8}
        color="#4FC3F7"
      />
    </mesh>
  );
}
