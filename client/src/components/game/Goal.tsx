import { useTexture } from "@react-three/drei";

interface GoalProps {
  position: [number, number, number];
}

export default function Goal({ position }: GoalProps) {
  const woodTexture = useTexture("/textures/wood.jpg");

  return (
    <group position={position}>
      {/* Goal frame - 5 units wide, 2 units high */}
      {/* Bottom bar */}
      <mesh position={[0, -1, 0]}>
        <boxGeometry args={[5.2, 0.1, 0.1]} />
        <meshLambertMaterial map={woodTexture} />
      </mesh>
      
      {/* Top bar */}
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[5.2, 0.1, 0.1]} />
        <meshLambertMaterial map={woodTexture} />
      </mesh>
      
      {/* Left post */}
      <mesh position={[-2.5, 0, 0]}>
        <boxGeometry args={[0.1, 2.1, 0.1]} />
        <meshLambertMaterial map={woodTexture} />
      </mesh>
      
      {/* Right post */}
      <mesh position={[2.5, 0, 0]}>
        <boxGeometry args={[0.1, 2.1, 0.1]} />
        <meshLambertMaterial map={woodTexture} />
      </mesh>
      
      {/* Net visualization */}
      <mesh position={[0, 0, 0.2]}>
        <planeGeometry args={[5, 2]} />
        <meshLambertMaterial 
          color="#FFFFFF" 
          transparent 
          opacity={0.3}
          wireframe
        />
      </mesh>
      
      {/* Zone markers (invisible, for targeting) */}
      {/* Zone 1: Bottom left */}
      <mesh position={[-1.25, -0.5, 0]} visible={false}>
        <boxGeometry args={[1.25, 1, 0.1]} />
      </mesh>
      
      {/* Zone 2: Top left */}
      <mesh position={[-1.25, 0.5, 0]} visible={false}>
        <boxGeometry args={[1.25, 1, 0.1]} />
      </mesh>
      
      {/* Zone 3: Center top (over goalie) */}
      <mesh position={[0, 0.5, 0]} visible={false}>
        <boxGeometry args={[2.5, 1, 0.1]} />
      </mesh>
      
      {/* Zone 4: Top right */}
      <mesh position={[1.25, 0.5, 0]} visible={false}>
        <boxGeometry args={[1.25, 1, 0.1]} />
      </mesh>
      
      {/* Zone 5: Bottom right */}
      <mesh position={[1.25, -0.5, 0]} visible={false}>
        <boxGeometry args={[1.25, 1, 0.1]} />
      </mesh>
    </group>
  );
}
