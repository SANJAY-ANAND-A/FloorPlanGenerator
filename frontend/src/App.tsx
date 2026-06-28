import { Toaster } from 'react-hot-toast';
import FloorplanCanvas from './components/FloorplanCanvas';
import PromptInput from './components/PromptInput';
import PropertyEditor from './components/PropertyEditor';
import ExportButtons from './components/ExportButtons';
import SavedFloorplans from './components/SavedFloorplans';
import Gallery from './components/Gallery';

function App() {
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <Toaster />
      <header className="mb-4">
        <h1 className="text-2xl font-bold">AI Floorplan Generator</h1>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3">
          <PromptInput />
          <FloorplanCanvas />
        </div>
        <div className="lg:col-span-1">
          <PropertyEditor />
          <ExportButtons />
          <SavedFloorplans />
          <Gallery />
        </div>
      </div>
    </div>
  );
}

export default App;
