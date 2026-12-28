import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChartColumn, Copy, FileCheck, GitBranch, LayoutDashboard, LifeBuoy, LogOut, Menu, Settings, Sparkles, Users, Wallet, X } from 'lucide-react';
import { BRAND, Plan } from '@rh/ui';
import { useStore } from './store';
import { SignIn } from './pages/SignIn';
import { Overview, Reports } from './pages/Overview';
import { Verification, Flags } from './pages/Verify';
import { Leads } from './pages/Leads';
import { Complaints, People } from './pages/People';
import { AiMonitor, Payments } from './pages/Money';
import { SettingsPage } from './pages/Settings';

export function App() {
  const s = useStore();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [loc.pathname]);
  if (!s.signedIn) return <SignIn />;
  const nav = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/verification', label: 'Verification', icon: FileCheck, n: s.queue.length },
    { to: '/flags', label: 'Flags', icon: Copy, n: s.flags },
    { to: '/leads', label: 'Leads', icon: GitBranch },
    { to: '/people', label: 'People', icon: Users },
    { to: '/payments', label: 'Payments', icon: Wallet, n: s.payments.filter((p) => p.status === 'Refund asked').length },
    { to: '/complaints', label: 'Complaints', icon: LifeBuoy, n: s.complaints.length },
    { to: '/reports', label: 'Reports', icon: ChartColumn },
    { to: '/ai', label: 'AI monitor', icon: Sparkles },
    { to: '/settings/areas', label: 'Settings', icon: Settings, base: '/settings' },
  ];
  return (
    <div className="layout">
      <aside className={open ? 'open' : ''}>
        <div className="brand"><Plan proof="fffff" width={40} /><span><b>{BRAND}</b><small>Admin, Pune</small></span>
          <button className="only-m iconbtn" aria-label="Close menu" onClick={() => setOpen(false)}><X size={22} /></button></div>
        <nav aria-label="Main">
          {nav.map(({ to, label, icon: Icon, n, base }) => {
            const on = base ? loc.pathname.startsWith(base) : loc.pathname === to;
            return (
              <NavLink key={to} to={to} className={on ? 'on' : ''}>
                {on && <motion.i layoutId="nav" className="navpill" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} />}
                <Icon size={19} /><span>{label}</span>{!!n && <em>{n}</em>}
              </NavLink>
            );
          })}
        </nav>
        <button className="out" onClick={() => s.setSignedIn(false)}><LogOut size={18} />Sign out</button>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <main>
        <button className="only-m iconbtn menu" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={22} /></button>
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname.startsWith('/settings') ? '/settings' : loc.pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
            <Routes location={loc}>
              <Route path="/" element={<Overview />} />
              <Route path="/verification" element={<Verification />} />
              <Route path="/flags" element={<Flags />} />
              <Route path="/leads" element={<Leads />} />
              <Route path="/people" element={<People />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/complaints" element={<Complaints />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/ai" element={<AiMonitor />} />
              <Route path="/settings/:tab" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export const Head = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <header className="head"><h1>{title}</h1><div className="row wrap">{children}</div></header>
);
