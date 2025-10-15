import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import * as THREE from "three";

export type ShootingZone = 1 | 2 | 3 | 4 | 5;
export type GoaliePosition = 1 | 2 | 3;
export type ShotResult = 'goal' | 'blocked' | 'miss' | 'skip_goal' | null;

interface Ball {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  inFlight: boolean;
}

interface GameState {
  // Game state
  score: number;
  goals: number;
  isAiming: boolean;
  aimPower: number;
  aimDirection: THREE.Vector3;
  
  // Ball physics
  ball: Ball;
  ballInFlight: boolean;
  
  // Goalie
  goaliePosition: GoaliePosition;
  
  // Shot result
  lastShotResult: ShotResult;
  
  // Mouse/touch tracking
  isDragging: boolean;
  dragStart: THREE.Vector2;
  dragCurrent: THREE.Vector2;
}

interface WaterPoloStore extends GameState {
  // Actions
  startAiming: (screenPosition: THREE.Vector2) => void;
  updateAim: (screenPosition: THREE.Vector2) => void;
  shoot: () => void;
  resetGame: () => void;
  changeGoaliePosition: (position: GoaliePosition) => void;
  updateGameState: (delta: number) => void;
}

const initialBallPosition = new THREE.Vector3(-3, 1, 8);

export const useWaterPolo = create<WaterPoloStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    score: 0,
    goals: 0,
    isAiming: false,
    aimPower: 0,
    aimDirection: new THREE.Vector3(0, 0, -1),
    
    ball: {
      position: initialBallPosition.clone(),
      velocity: new THREE.Vector3(0, 0, 0),
      inFlight: false,
    },
    ballInFlight: false,
    
    goaliePosition: 1,
    lastShotResult: null,
    
    isDragging: false,
    dragStart: new THREE.Vector2(0, 0),
    dragCurrent: new THREE.Vector2(0, 0),

    // Actions
    startAiming: (screenPosition) => {
      set((state) => ({
        isAiming: true,
        isDragging: true,
        dragStart: screenPosition.clone(),
        dragCurrent: screenPosition.clone(),
        aimPower: 0,
      }));
    },

    updateAim: (screenPosition) => {
      const state = get();
      if (!state.isDragging) return;

      const dragDistance = state.dragStart.distanceTo(screenPosition);
      const power = Math.min(dragDistance / 100, 1); // Normalize to 0-1
      
      // Calculate aim direction based on drag
      const direction = new THREE.Vector3(
        (screenPosition.x - state.dragStart.x) * 0.01,
        -(screenPosition.y - state.dragStart.y) * 0.01,
        -1
      ).normalize();

      set({
        dragCurrent: screenPosition.clone(),
        aimPower: power,
        aimDirection: direction,
      });
    },

    shoot: () => {
      const state = get();
      if (!state.isAiming || state.aimPower === 0) return;

      // Calculate initial velocity based on power and direction
      const velocity = state.aimDirection.clone().multiplyScalar(state.aimPower * 20);
      
      set({
        ball: {
          position: initialBallPosition.clone(),
          velocity: velocity,
          inFlight: true,
        },
        ballInFlight: true,
        isAiming: false,
        isDragging: false,
        aimPower: 0,
      });
    },

    resetGame: () => {
      set({
        score: 0,
        goals: 0,
        isAiming: false,
        aimPower: 0,
        ball: {
          position: initialBallPosition.clone(),
          velocity: new THREE.Vector3(0, 0, 0),
          inFlight: false,
        },
        ballInFlight: false,
        lastShotResult: null,
        isDragging: false,
      });
    },

    changeGoaliePosition: (position) => {
      set({ goaliePosition: position });
    },

    updateGameState: (delta) => {
      const state = get();
      
      if (state.ballInFlight) {
        const newBall = { ...state.ball };
        
        // Apply gravity
        newBall.velocity.y -= 9.8 * delta;
        
        // Update position
        newBall.position.add(newBall.velocity.clone().multiplyScalar(delta));
        
        // Check for water collision (skip mechanic)
        if (newBall.position.y <= 0 && newBall.velocity.y < 0) {
          // Water skip - bounce up with reduced velocity
          newBall.velocity.y = Math.abs(newBall.velocity.y) * 0.6;
          newBall.position.y = 0.1;
        }
        
        // Check for goal collision
        const goalZ = -15;
        if (newBall.position.z <= goalZ && newBall.position.z >= goalZ - 1) {
          // Determine which zone was hit
          let zone: ShootingZone;
          if (newBall.position.x <= -1.25) {
            zone = newBall.position.y > 0 ? 2 : 1;
          } else if (newBall.position.x >= 1.25) {
            zone = newBall.position.y > 0 ? 4 : 5;
          } else {
            zone = 3;
          }
          
          // Check if goalie blocks the shot
          const blocked = isBlocked(zone, state.goaliePosition);
          
          let result: ShotResult;
          if (blocked) {
            result = 'blocked';
          } else {
            result = 'goal';
            set((state) => ({ goals: state.goals + 1, score: state.score + 10 }));
          }
          
          set({
            ballInFlight: false,
            ball: {
              position: initialBallPosition.clone(),
              velocity: new THREE.Vector3(0, 0, 0),
              inFlight: false,
            },
            lastShotResult: result,
          });
          
          return;
        }
        
        // Check if ball went out of bounds
        if (newBall.position.z < -20 || Math.abs(newBall.position.x) > 10) {
          set({
            ballInFlight: false,
            ball: {
              position: initialBallPosition.clone(),
              velocity: new THREE.Vector3(0, 0, 0),
              inFlight: false,
            },
            lastShotResult: 'miss',
          });
          return;
        }
        
        set({ ball: newBall });
      }
    },
  }))
);

// Helper function to determine if a shot is blocked
function isBlocked(zone: ShootingZone, goaliePosition: GoaliePosition): boolean {
  switch (goaliePosition) {
    case 1: // Vertical - blocks 1, 3, 5
      return [1, 3, 5].includes(zone);
    case 2: // Low stance - blocks 1, 2, 4, 5 but not skips to 2/4 or zone 3
      return [1, 2, 4, 5].includes(zone) && zone !== 3;
    case 3: // Out of goal - blocks everything
      return true;
    default:
      return false;
  }
}

// Set up mouse/touch event listeners
if (typeof window !== 'undefined') {
  const handleMouseDown = (e: MouseEvent) => {
    const { startAiming } = useWaterPolo.getState();
    startAiming(new THREE.Vector2(e.clientX, e.clientY));
  };

  const handleMouseMove = (e: MouseEvent) => {
    const { updateAim, isDragging } = useWaterPolo.getState();
    if (isDragging) {
      updateAim(new THREE.Vector2(e.clientX, e.clientY));
    }
  };

  const handleMouseUp = () => {
    const { shoot, isDragging } = useWaterPolo.getState();
    if (isDragging) {
      shoot();
    }
  };

  // Touch events
  const handleTouchStart = (e: TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    const { startAiming } = useWaterPolo.getState();
    startAiming(new THREE.Vector2(touch.clientX, touch.clientY));
  };

  const handleTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    const { updateAim, isDragging } = useWaterPolo.getState();
    if (isDragging) {
      updateAim(new THREE.Vector2(touch.clientX, touch.clientY));
    }
  };

  const handleTouchEnd = (e: TouchEvent) => {
    e.preventDefault();
    const { shoot, isDragging } = useWaterPolo.getState();
    if (isDragging) {
      shoot();
    }
  };

  // Add event listeners
  window.addEventListener('mousedown', handleMouseDown);
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);
  window.addEventListener('touchstart', handleTouchStart, { passive: false });
  window.addEventListener('touchmove', handleTouchMove, { passive: false });
  window.addEventListener('touchend', handleTouchEnd, { passive: false });
}
