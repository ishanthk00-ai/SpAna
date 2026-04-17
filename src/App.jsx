import React, { useState } from 'react';
import { LayoutDashboard, Plus, Activity, Mountain, Waves, Settings as SettingsIcon, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import LogSession from './pages/LogSession';
import Running from './pages/Running';
import Climbing from './pages/Climbing';
import Swimming from './pages/Swimming';
import Settings from './pages/Settings';
import { useSessions } from './hooks/useSessions';
import { useStats } from './hooks/useStats';
import { useToast } from './components/ui/Toast';
import './index.css';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard, color: '#f1f5f9' },
  { key: 'log', label: 'Log Session', Icon: Plus, color: '#f1f5f9' },
  { key: 'running', label: 'Running', Icon: Activity, color: '#f97316' },
  { key: 'climbing', label: 'Climbing', Icon: Mountain, color: '#a78bfa' },
  { key: 'swimming', label: 'Swimming', Icon: Waves, color: '#38bdf8' },
  { key: 'settings', label: 'Settings', Icon: SettingsIcon, color: '#64748b' },
];

function Sidebar({ activePage, onNavigate, collapsed, onToggle }) {
  return (
    <nav style={{
      width: collapsed ? 64 : 220,
      background: '#1a1a1a',
      borderRight: '1px solid #2e2e2e',
      display: 'flex',
      flexDirection: 'column',
      padding: '0 0 16px 0',
      transition: 'width 0.2s ease',
      flexShrink: 0,
      position: 'sticky',
      top: 0,
      height: '100vh',
      overflowX: 'hidden',
    }}>
      {/* Logo */}
      <div style={{
        padding: collapsed ? '20px 0' : '20px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        borderBottom: '1px solid #2e2e2e',
        marginBottom: 12,
        justifyContent: collapsed ? 'center' : 'flex-start',
        minHeight: 64,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: '#f9731620', border: '1px solid #f9731640',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Zap size={17} color="#f97316" />
        </div>
        {!collapsed && (
          <span style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.02em' }}>Apex</span>
        )}
      </div>

      {/* Nav items */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, padding: '0 8px' }}>
        {NAV_ITEMS.map(({ key, label, Icon, color }) => {
          const isActive = activePage === key;
          const isLog = key === 'log';
          return (
            <button
              key={key}
              onClick={() => onNavigate(key)}
              title={collapsed ? label : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: collapsed ? '10px' : '10px 12px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? '#f1f5f9' : '#64748b',
                background: isActive ? '#ffffff12' : 'transparent',
                justifyContent: collapsed ? 'center' : 'flex-start',
                width: '100%',
                textAlign: 'left',
                transition: 'background 0.12s, color 0.12s',
                ...(isLog && !isActive ? { marginTop: 4, marginBottom: 4 } : {}),
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = '#ffffff08'; e.currentTarget.style.color = '#f1f5f9'; } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = isActive ? '#f1f5f9' : '#64748b'; } }}
            >
              <Icon
                size={18}
                color={isActive ? color : '#64748b'}
                style={{ flexShrink: 0 }}
              />
              {!collapsed && label}
            </button>
          );
        })}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 8px', padding: 10, background: 'transparent',
          border: '1px solid #2e2e2e', borderRadius: 8, cursor: 'pointer',
          color: '#64748b', transition: 'background 0.12s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = '#ffffff08'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        {!collapsed && <span style={{ fontSize: 12, color: '#64748b', marginLeft: 6 }}>Collapse</span>}
      </button>
    </nav>
  );
}

function BottomNav({ activePage, onNavigate }) {
  const mobileItems = NAV_ITEMS.slice(0, 5); // No settings on mobile bottom nav
  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: '#1a1a1a',
      borderTop: '1px solid #2e2e2e',
      display: 'flex',
      zIndex: 100,
      paddingBottom: 'env(safe-area-inset-bottom)',
    }}>
      {mobileItems.map(({ key, label, Icon, color }) => {
        const isActive = activePage === key;
        return (
          <button
            key={key}
            onClick={() => onNavigate(key)}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              padding: '10px 0 8px', border: 'none', background: 'transparent',
              cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }}
          >
            <Icon size={20} color={isActive ? color : '#64748b'} />
            <span style={{ fontSize: 10, color: isActive ? color : '#64748b', fontWeight: isActive ? 600 : 400 }}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

const athleteName = localStorage.getItem('apex_athlete_name') || 'Athlete';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { sessions, runs, climbs, swims, addSession, deleteSession, clearAll, importSessions } = useSessions();
  const stats = useStats(sessions);
  const { showToast, ToastContainer } = useToast();

  const handleSave = (session) => {
    addSession(session);
    showToast(`${session.type.charAt(0).toUpperCase() + session.type.slice(1)} session saved!`, 'success');
    // Navigate to sport page
    setActivePage(session.type === 'run' ? 'running' : session.type === 'climb' ? 'climbing' : 'swimming');
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard sessions={sessions} stats={stats} onNavigate={setActivePage} />;
      case 'log': return <LogSession onSave={handleSave} />;
      case 'running': return <Running sessions={sessions} onNavigate={setActivePage} />;
      case 'climbing': return <Climbing sessions={sessions} onNavigate={setActivePage} />;
      case 'swimming': return <Swimming sessions={sessions} onNavigate={setActivePage} />;
      case 'settings': return <Settings sessions={sessions} onClearAll={clearAll} onImport={importSessions} onShowToast={showToast} />;
      default: return <Dashboard sessions={sessions} stats={stats} onNavigate={setActivePage} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0f0f0f' }}>
      {/* Desktop sidebar */}
      <div style={{ display: 'none' }} className="desktop-sidebar-wrapper">
        <Sidebar activePage={activePage} onNavigate={setActivePage} collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(c => !c)} />
      </div>

      {/* Sidebar — always rendered, hidden with CSS on mobile */}
      <style>{`
        @media (min-width: 768px) {
          .sidebar { display: flex !important; }
          .bottom-nav { display: none !important; }
          .main-content { padding-bottom: 0 !important; }
        }
        @media (max-width: 767px) {
          .sidebar { display: none !important; }
          .bottom-nav { display: flex !important; }
        }
      `}</style>

      <div className="sidebar" style={{ display: 'flex' }}>
        <Sidebar activePage={activePage} onNavigate={setActivePage} collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(c => !c)} />
      </div>

      {/* Main content */}
      <main className="main-content" style={{
        flex: 1,
        padding: '32px 32px 80px',
        overflowY: 'auto',
        minWidth: 0,
        maxWidth: 1024,
      }}>
        {renderPage()}
      </main>

      {/* Mobile bottom nav */}
      <div className="bottom-nav" style={{ display: 'none' }}>
        <BottomNav activePage={activePage} onNavigate={setActivePage} />
      </div>

      <ToastContainer />
    </div>
  );
}
