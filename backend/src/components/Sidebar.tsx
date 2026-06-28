import type { Tab } from '../App';

const NAV_ITEMS: { id: Tab; label: string; icon: string; badge?: string }[] = [
  { id: 'overview',      label: 'Overview',      icon: '⚡', badge: 'v1.0' },
  { id: 'endpoints',     label: 'API Endpoints',  icon: '🔌' },
  { id: 'schema',        label: 'Data Schema',    icon: '🗄️' },
  { id: 'pipeline',      label: 'AI Pipeline',    icon: '🤖' },
  { id: 'architecture',  label: 'Architecture',   icon: '🏗️' },
  { id: 'setup',         label: 'Setup & Env',    icon: '⚙️' },
];

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col shrink-0">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm">
            🏠
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">Floorplan AI</p>
            <p className="text-gray-500 text-xs mt-0.5">Backend Reference</p>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="px-4 py-3 border-b border-gray-800">
        <div className="bg-gray-800 rounded-lg px-3 py-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-400">Base URL</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <code className="text-xs text-violet-400">localhost:3001</code>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 space-y-1">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`
              w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 text-left
              ${activeTab === item.id
                ? 'bg-violet-600/20 text-violet-300 border border-violet-600/30'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
              }
            `}
          >
            <span className="text-base">{item.icon}</span>
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-700/50 text-violet-300">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Footer stack */}
      <div className="px-4 py-4 border-t border-gray-800 space-y-1.5">
        {['Express', 'MongoDB', 'OpenAI', 'Clerk', 'Zod'].map((tech) => (
          <div key={tech} className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-xs text-gray-500">{tech}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
