import { useApp } from '../context/AppContext';

const TABS = [
  { id: 'home',     icon: '🏠', label: 'Home'    },
  { id: 'track',    icon: '🗺️', label: 'Track'   },
  { id: 'history',  icon: '📋', label: 'History' },
  { id: 'settings', icon: '⚙️', label: 'Settings'},
];

export default function NavBar({ active, onNavigate }) {
  const { primaryRide } = useApp();

  return (
    <nav className="nav-bar">
      <div className="nav-items">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`nav-item ${active === tab.id ? 'active' : ''}`}
            onClick={() => onNavigate(tab.id)}
          >
            <span className="nav-icon">
              {tab.id === 'track' && primaryRide
                ? <span style={{ position:'relative' }}>🗺️<span style={{ position:'absolute', top:-4, right:-4, width:8, height:8, borderRadius:'50%', background:'var(--neon-green)' }} /></span>
                : tab.icon
              }
            </span>
            <span className="nav-label">{tab.label}</span>
            {active === tab.id && (
              <span style={{
                position:'absolute', bottom:-12, left:'50%', transform:'translateX(-50%)',
                width:4, height:4, borderRadius:'50%', background:'var(--neon-purple)'
              }} />
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
