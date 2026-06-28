import { Room } from '../types';
import { motion } from 'framer-motion';
import { useDragRoom } from '../hooks/useDragRoom';

interface Props {
  room: Room;
  onClick: () => void;
}

export default function RoomComponent({ room, onClick }: Props) {
  const { onDragEnd } = useDragRoom(room);

  return (
    <motion.rect
      x={room.x}
      y={room.y}
      width={room.width}
      height={room.height}
      fill="white"
      stroke="black"
      strokeWidth="0.5"
      onClick={onClick}
      drag
      onDragEnd={onDragEnd}
      whileHover={{ scale: 1.05 }}
      dragConstraints={{ left: 0, right: 100 - room.width, top: 0, bottom: 100 - room.height }}
    />
  );
}
