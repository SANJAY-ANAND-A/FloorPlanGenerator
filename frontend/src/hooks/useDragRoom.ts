import { useFloorplanStore } from '../store/floorplanStore';
import { Room } from '../types';

export const useDragRoom = (room: Room) => {
  const { updateRoom } = useFloorplanStore();

  const onDragEnd = (_: any, info: any) => {
    updateRoom(room.id, {
      x: Math.round(room.x + info.offset.x),
      y: Math.round(room.y + info.offset.y)
    });
  };

  return { onDragEnd };
};
