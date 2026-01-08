import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { SystemProvider, useSystem } from './context/SystemContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Logs from './pages/Logs';
import clsx from 'clsx';

function Layout({ children }) {
  const { mode, toggleMode, user, setUser } = useSystem();
  const isVulnerable = mode === 'vulnerable';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header / Navbar */}
      <header className={clsx(
        "p-4 border-b-4 flex justify-between items-center shadow-lg",
        isVulnerable ? "border-neon-red bg-red-900/10" : "border-neon-green bg-green-900/10"
      )}>
        <div className="flex items-center gap-4">
          <div className={clsx("w-3 h-3 rounded-full animate-pulse", isVulnerable ? "bg-neon-red" : "bg-neon-green")}></div>
          <h1 className="text-2xl font-bold tracking-widest text-white">
            SCADA CONTROL <span className="opacity-50">V.4.3.7</span>
          </h1>
        </div>

        <div className="flex items-center gap-6">
          {/* Navigation */}
          {user && (
            <nav className="flex gap-4 text-sm font-semibold">
              <Link to="/" className="hover:text-neon-cyan">DASHBOARD</Link>
              <Link to="/upload" className="hover:text-neon-cyan">DOCUMENTS</Link>
              <Link to="/logs" className="text-neon-alert hover:text-white">MONITORING</Link>
            </nav>
          )}

          {/* Mode Switcher */}
          <button
            onClick={toggleMode}
            className={clsx(
              "px-4 py-1 rounded text-xs font-bold uppercase border transition-all",
              isVulnerable
                ? "border-neon-red text-neon-red hover:bg-neon-red hover:text-white"
                : "border-neon-green text-neon-green hover:bg-neon-green hover:text-white"
            )}
          >
            Mode: {mode}
          </button>

          {/* User Info */}
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">OPERATOR: {user.username.toUpperCase()}</span>
              <button onClick={() => setUser(null)} className="text-xs text-red-400 hover:text-red-300">[LOGOUT]</button>
            </div>
          ) : (
            <span className="text-xs text-slate-500">NOT AUTHENTICATED</span>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 relative overflow-hidden">
        {/* Background Decor */}
        <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-0 bg-[length:100%_2px,3px_100%]"></div>
        <div className="relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user } = useSystem();
  if (!user) return <Navigate to="/login" />;
  return children;
}

export default function App() {
  return (
    <SystemProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
            <Route path="/logs" element={<ProtectedRoute><Logs /></ProtectedRoute>} />
          </Routes>
        </Layout>
      </Router>
    </SystemProvider>
  );
}
