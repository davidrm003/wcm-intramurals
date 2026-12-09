import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { GameAttendanceModal } from './components/GameAttendanceModal';
import { Navbar } from './components/Navbar';
import { LeagueProvider } from './context/LeagueContext';
import { AdminPage } from './pages/AdminPage';
import { HomePage } from './pages/HomePage';
import { SchedulePage } from './pages/SchedulePage';
import { SportDetailPage } from './pages/SportDetailPage';
import { SportsDirectoryPage } from './pages/SportsDirectoryPage';
import { TeamDetailPage } from './pages/TeamDetailPage';
import { TeamsDirectoryPage } from './pages/TeamsDirectoryPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <LeagueProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/sports" element={<SportsDirectoryPage />} />
              <Route path="/sports/:sportId" element={<SportDetailPage />} />
              <Route path="/teams" element={<TeamsDirectoryPage />} />
              <Route path="/teams/:teamId" element={<TeamDetailPage />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <GameAttendanceModal />
        </div>
      </BrowserRouter>
    </LeagueProvider>
  );
}

export default App;
