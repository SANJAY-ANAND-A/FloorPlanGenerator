import { useFloorplanStore } from '../store/floorplanStore';
import DoorWindowEditor from './DoorWindowEditor';

export default function PropertyEditor() {
  const { rooms, selectedRoomId, updateRoom } = useFloorplanStore();
  const room = rooms.find(r => r.id === selectedRoomId);

  if (!room) return <div className="p-4 bg-white rounded shadow">Select a room to edit</div>;

  return (
    <div className="p-4 bg-white rounded shadow mb-4">
      <h2 className="text-xl font-bold mb-2">Edit {room.name}</h2>
      <input 
        value={room.name} 
        onChange={(e) => updateRoom(room.id, { name: e.target.value })}
        className="border p-2 w-full mb-4"
      />
      <DoorWindowEditor room={room} />
    </div>
  );
}
