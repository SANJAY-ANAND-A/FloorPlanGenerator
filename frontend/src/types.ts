export interface BackendDoor {
  wall: 'N' | 'S' | 'E' | 'W';
  position: number;
  type: 'swing' | 'sliding';
}

export interface BackendWindow {
  wall: 'N' | 'S' | 'E' | 'W';
  position: number;
  width: number;
}

export interface BackendRoom {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  doors: BackendDoor[];
  windows: BackendWindow[];
}

export interface Room {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  doors: BackendDoor[];
  windows: BackendWindow[];
}

export interface DoorWindow {
  id: string;
  type: 'door' | 'window';
  side: 'top' | 'right' | 'bottom' | 'left';
  position: number; // 0 to 1 along the side
}
