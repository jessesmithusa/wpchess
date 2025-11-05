import { create } from 'zustand';

export interface Player {
  x: number;
  y: number;
  type: 'O' | 'X';
  id: string;
  displayChar?: string;
}

export interface GameState {
  defenders: Player[];
  attackers: Player[];
  turn: number;
}

interface GridGameStore {
  currentState: GameState;
  history: GameState[];
  currentTurn: number;
  isPlaying: boolean;
  playSpeed: number;
  selectedPlayer: string | null;
  
  // Actions
  setPlayers: (defenders: Player[], attackers: Player[]) => void;
  stepForward: () => void;
  stepBackward: () => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  goToTurn: (turn: number) => void;
  setPlaySpeed: (speed: number) => void;
  
  // Algorithm functions
  movePlayer: (playerId: string, newX: number, newY: number) => void;
  executeTurn: (movementAlgorithm: (state: GameState) => GameState) => void;
  
  // Interactive functions
  selectPlayer: (playerId: string | null) => void;
  updatePlayerLabel: (playerId: string, label: string) => void;
  updatePlayerPosition: (playerId: string, x: number, y: number) => void;
}

const initialDefenders: Player[] = [
  { x: 1, y: 1, type: 'X', id: 'D1' },
  { x: 3, y: 1, type: 'X', id: 'D2' },
  { x: 5, y: 1, type: 'X', id: 'D3' },
  { x: 9, y: 1, type: 'X', id: 'D4' },
  { x: 11, y: 1, type: 'X', id: 'D5' },
  { x: 13, y: 1, type: 'X', id: 'D6' },
];

const initialAttackers: Player[] = [
  { x: 1, y: 25, type: 'O', id: 'A1' },
  { x: 3, y: 25, type: 'O', id: 'A2' },
  { x: 5, y: 25, type: 'O', id: 'A3' },
  { x: 9, y: 25, type: 'O', id: 'A4' },
  { x: 11, y: 25, type: 'O', id: 'A5' },
  { x: 13, y: 25, type: 'O', id: 'A6' },
];

const initialState: GameState = {
  defenders: initialDefenders,
  attackers: initialAttackers,
  turn: 0,
};

export const useGridGame = create<GridGameStore>((set, get) => ({
  currentState: initialState,
  history: [initialState],
  currentTurn: 0,
  isPlaying: false,
  playSpeed: 1000,
  selectedPlayer: null,

  setPlayers: (defenders, attackers) => {
    const newState: GameState = {
      defenders,
      attackers,
      turn: 0,
    };
    set({
      currentState: newState,
      history: [newState],
      currentTurn: 0,
    });
  },

  stepForward: () => {
    const { currentTurn, history } = get();
    if (currentTurn < history.length - 1) {
      const nextTurn = currentTurn + 1;
      set({
        currentTurn: nextTurn,
        currentState: history[nextTurn],
      });
    }
  },

  stepBackward: () => {
    const { currentTurn, history } = get();
    if (currentTurn > 0) {
      const prevTurn = currentTurn - 1;
      set({
        currentTurn: prevTurn,
        currentState: history[prevTurn],
      });
    }
  },

  play: () => {
    set({ isPlaying: true });
  },

  pause: () => {
    set({ isPlaying: false });
  },

  reset: () => {
    set({
      currentState: initialState,
      history: [initialState],
      currentTurn: 0,
      isPlaying: false,
    });
  },

  goToTurn: (turn) => {
    const { history } = get();
    if (turn >= 0 && turn < history.length) {
      set({
        currentTurn: turn,
        currentState: history[turn],
      });
    }
  },

  setPlaySpeed: (speed) => {
    set({ playSpeed: speed });
  },

  movePlayer: (playerId, newX, newY) => {
    const { currentState } = get();
    
    const newDefenders = currentState.defenders.map(p =>
      p.id === playerId ? { ...p, x: newX, y: newY } : p
    );
    const newAttackers = currentState.attackers.map(p =>
      p.id === playerId ? { ...p, x: newX, y: newY } : p
    );
    
    const newState: GameState = {
      defenders: newDefenders,
      attackers: newAttackers,
      turn: currentState.turn + 1,
    };
    
    set((state) => ({
      currentState: newState,
      history: [...state.history.slice(0, state.currentTurn + 1), newState],
      currentTurn: state.currentTurn + 1,
    }));
  },

  executeTurn: (movementAlgorithm) => {
    const { currentState, currentTurn, history } = get();
    const newState = movementAlgorithm(currentState);
    
    set({
      currentState: newState,
      history: [...history.slice(0, currentTurn + 1), newState],
      currentTurn: currentTurn + 1,
    });
  },

  selectPlayer: (playerId) => {
    set({ selectedPlayer: playerId });
  },

  updatePlayerLabel: (playerId, label) => {
    const { currentState, history, currentTurn } = get();
    
    const sanitizedLabel = label.charAt(0);
    
    const updatePlayers = (state: GameState): GameState => ({
      ...state,
      defenders: state.defenders.map(p =>
        p.id === playerId ? { ...p, displayChar: sanitizedLabel } : p
      ),
      attackers: state.attackers.map(p =>
        p.id === playerId ? { ...p, displayChar: sanitizedLabel } : p
      ),
    });
    
    const newCurrentState = updatePlayers(currentState);
    const newHistory = history.map(updatePlayers);
    
    set({
      currentState: newCurrentState,
      history: newHistory,
    });
  },

  updatePlayerPosition: (playerId, x, y) => {
    const { currentState, history, currentTurn } = get();
    
    const updatePlayers = (state: GameState): GameState => ({
      ...state,
      defenders: state.defenders.map(p =>
        p.id === playerId ? { ...p, x, y } : p
      ),
      attackers: state.attackers.map(p =>
        p.id === playerId ? { ...p, x, y } : p
      ),
    });
    
    const newCurrentState = updatePlayers(currentState);
    const newHistory = [...history.slice(0, currentTurn + 1), newCurrentState];
    
    set({
      currentState: newCurrentState,
      history: newHistory,
      currentTurn: newHistory.length - 1,
    });
  },
}));
