import { Room } from '../types';

interface Props {
  room: Room;
}

export default function DoorWindowEditor({ room }: Props) {
  return (
    <div>
      <h3 className="font-semibold mb-2">Doors & Windows</h3>
      {room.doorsWindows.map(dw => (
        <div key={dw.id} className="text-sm">
          {dw.type} on {dw.side}
        </div>
      ))}
      <button className="text-blue-500 text-sm">Add Door/Window</button>
    </div>
  );
}
