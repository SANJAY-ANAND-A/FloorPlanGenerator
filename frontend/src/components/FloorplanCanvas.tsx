import { useFloorplanStore } from '../store/floorplanStore';
import RoomComponent from './Room';

export default function FloorplanCanvas() {
  const { rooms, selectRoom } = useFloorplanStore();

  return (
    <div className="bg-white p-4 rounded-lg shadow" id="floorplan-container">
      <svg viewBox="0 0 100 100" className="w-full h-auto border">
        {rooms.map(room => (
          <RoomComponent key={room.id} room={room} onClick={() => selectRoom(room.id)} />
        ))}
      </svg>
    </div>
  );
}
