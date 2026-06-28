import { create } from 'zustand';
import { Room } from '../types';

interface FloorplanState {
  rooms: Room[];
  selectedRoomId: string | null;
  history: Room[][];
  prompt: string;
  isGenerating: boolean;
  setRooms: (rooms: Room[]) => void;
  updateRoom: (id: string, updates: Partial<Room>) => void;
  selectRoom: (id: string | null) => void;
  undo: () => void;
  setPrompt: (prompt: string) => void;
  setIsGenerating: (isGenerating: boolean) => void;
}

export const useFloorplanStore = create<FloorplanState>((set) => ({
  rooms: [],
  selectedRoomId: null,
  history: [],
  prompt: '',
  isGenerating: false,
  setRooms: (rooms) => set((state) => ({ 
    history: [...state.history, state.rooms], 
    rooms 
  })),
  updateRoom: (id, updates) => set((state) => ({
    history: [...state.history, state.rooms],
    rooms: state.rooms.map((room) => 
      room.id === id ? { ...room, ...updates } : room
    )
  })),
  selectRoom: (id) => set({ selectedRoomId: id }),
  undo: () => set((state) => {
    if (state.history.length === 0) return state;
    const previous = state.history[state.history.length - 1];
    return {
      rooms: previous,
      history: state.history.slice(0, -1)
    };
  }),
  setPrompt: (prompt) => set({ prompt }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
}));
