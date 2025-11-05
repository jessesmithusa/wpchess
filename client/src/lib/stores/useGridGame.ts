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

export interface Phase {
  id: string;
  label: string;
  stepIndex: number;
}

export interface Play {
  id: string;
  name: string;
  steps: GameState[];
  phases: Phase[];
}

interface GridGameStore {
  currentState: GameState;
  history: GameState[];
  currentTurn: number;
  isPlaying: boolean;
  playSpeed: number;
  selectedPlayer: string | null;
  
  // Play system
  savedPlays: Play[];
  selectedPlayId: string | null;
  isPlayingPlay: boolean;
  currentPlayStep: number;
  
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
  
  // Play management
  savePlay: (name: string) => void;
  selectPlay: (playId: string | null) => void;
  deletePlay: (playId: string) => void;
  executePlay: () => void;
  pausePlay: () => void;
  goToPlayStep: (step: number) => void;
  
  // Phase management
  addPhase: (playId: string, label: string, stepIndex: number) => void;
  deletePhase: (playId: string, phaseId: string) => void;
  jumpToPhase: (phaseId: string) => void;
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
  
  // Play system
  savedPlays: [],
  selectedPlayId: null,
  isPlayingPlay: false,
  currentPlayStep: 0,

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
    const { currentTurn, history, isPlayingPlay } = get();
    if (currentTurn < history.length - 1) {
      const nextTurn = currentTurn + 1;
      set({
        currentTurn: nextTurn,
        currentState: history[nextTurn],
        currentPlayStep: isPlayingPlay ? nextTurn : get().currentPlayStep,
      });
    }
  },

  stepBackward: () => {
    const { currentTurn, history, isPlayingPlay } = get();
    if (currentTurn > 0) {
      const prevTurn = currentTurn - 1;
      set({
        currentTurn: prevTurn,
        currentState: history[prevTurn],
        currentPlayStep: isPlayingPlay ? prevTurn : get().currentPlayStep,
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
      isPlayingPlay: false,
      currentPlayStep: 0,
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

  savePlay: (name) => {
    const { history, savedPlays } = get();
    
    const sanitizedName = name
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 115);
    
    if (!sanitizedName) return;
    
    const newPlay: Play = {
      id: `play-${Date.now()}`,
      name: sanitizedName,
      steps: [...history],
      phases: [],
    };
    
    set({
      savedPlays: [...savedPlays, newPlay],
    });
  },

  selectPlay: (playId) => {
    const { savedPlays } = get();
    const selectedPlay = savedPlays.find(p => p.id === playId);
    
    if (selectedPlay) {
      set({
        selectedPlayId: playId,
        currentPlayStep: 0,
        history: selectedPlay.steps,
        currentTurn: 0,
        currentState: selectedPlay.steps[0],
      });
    } else {
      set({ selectedPlayId: playId, currentPlayStep: 0 });
    }
  },

  deletePlay: (playId) => {
    const { savedPlays } = get();
    set({
      savedPlays: savedPlays.filter(p => p.id !== playId),
      selectedPlayId: get().selectedPlayId === playId ? null : get().selectedPlayId,
    });
  },

  executePlay: () => {
    const { selectedPlayId, savedPlays } = get();
    if (!selectedPlayId) return;
    
    const selectedPlay = savedPlays.find(p => p.id === selectedPlayId);
    if (!selectedPlay || selectedPlay.steps.length === 0) return;
    
    set({
      isPlayingPlay: true,
      currentPlayStep: 0,
      currentState: selectedPlay.steps[0],
      history: selectedPlay.steps,
      currentTurn: 0,
    });
  },

  pausePlay: () => {
    set({ 
      isPlayingPlay: false,
    });
  },

  goToPlayStep: (step: number) => {
    const { history } = get();
    if (step >= 0 && step < history.length) {
      set({
        currentTurn: step,
        currentState: history[step],
        currentPlayStep: step,
      });
    }
  },

  addPhase: (playId, label, stepIndex) => {
    const { savedPlays } = get();
    
    const sanitizedLabel = label
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 115);
    
    if (!sanitizedLabel) return;
    
    const targetPlay = savedPlays.find(p => p.id === playId);
    if (!targetPlay || stepIndex < 0 || stepIndex >= targetPlay.steps.length) return;
    
    const newPhase: Phase = {
      id: `phase-${Date.now()}`,
      label: sanitizedLabel,
      stepIndex,
    };
    
    const updatedPlays = savedPlays.map(play =>
      play.id === playId
        ? { ...play, phases: [...(play.phases || []), newPhase] }
        : play
    );
    
    set({ savedPlays: updatedPlays });
  },

  deletePhase: (playId, phaseId) => {
    const { savedPlays } = get();
    
    const updatedPlays = savedPlays.map(play =>
      play.id === playId
        ? { ...play, phases: (play.phases || []).filter(p => p.id !== phaseId) }
        : play
    );
    
    set({ savedPlays: updatedPlays });
  },

  jumpToPhase: (phaseId) => {
    const { selectedPlayId, savedPlays } = get();
    if (!selectedPlayId) return;
    
    const selectedPlay = savedPlays.find(p => p.id === selectedPlayId);
    if (!selectedPlay) return;
    
    const phase = selectedPlay.phases?.find(p => p.id === phaseId);
    if (!phase) return;
    
    const step = phase.stepIndex;
    if (step >= 0 && step < selectedPlay.steps.length) {
      set({
        history: selectedPlay.steps,
        currentTurn: step,
        currentState: selectedPlay.steps[step],
        currentPlayStep: step,
      });
    }
  },
}));
