import { useState } from 'react';
import { useFloorplanStore } from '../store/floorplanStore';
import toast from 'react-hot-toast';

export default function PromptInput() {
  const [input, setInput] = useState('');
  const { setPrompt, setIsGenerating, setRooms, isGenerating } = useFloorplanStore();

  const handleSubmit = async () => {
    if (!input.trim() || isGenerating) return;

    setIsGenerating(true);
    setPrompt(input);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input.trim() }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || 'Generation failed');
      }

      const rooms = data.data?.floorplan?.rooms ?? [];
      setRooms(rooms);

      if (data.data?.isFallback) {
        toast.success('Floorplan generated from template (demo mode)');
      } else {
        toast.success('Floorplan generated!');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate';
      toast.error(message);
      console.error('Generate error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow mb-4">
      <textarea
        className="w-full border p-2 rounded mb-2"
        placeholder="Enter prompt (e.g., '3 bedroom house with open kitchen')"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        disabled={isGenerating}
      />
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
        onClick={handleSubmit}
        disabled={isGenerating || !input.trim()}
      >
        {isGenerating ? 'Generating...' : 'Generate'}
      </button>
    </div>
  );
}