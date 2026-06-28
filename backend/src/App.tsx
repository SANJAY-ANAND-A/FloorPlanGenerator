import { useState } from 'react';
import Sidebar from './components/Sidebar';
import OverviewTab from './components/tabs/OverviewTab';
import EndpointsTab from './components/tabs/EndpointsTab';
import SchemaTab from './components/tabs/SchemaTab';
import PipelineTab from './components/tabs/PipelineTab';
import ArchitectureTab from './components/tabs/ArchitectureTab';
import SetupTab from './components/tabs/SetupTab';

export type Tab = 'overview' | 'endpoints' | 'schema' | 'pipeline' | 'architecture' | 'setup';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':      return <OverviewTab />;
      case 'endpoints':     return <EndpointsTab />;
      case 'schema':        return <SchemaTab />;
      case 'pipeline':      return <PipelineTab />;
      case 'architecture':  return <ArchitectureTab />;
      case 'setup':         return <SetupTab />;
      default:              return <OverviewTab />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden font-mono">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 overflow-y-auto">
        {renderTab()}
      </main>
    </div>
  );
}
