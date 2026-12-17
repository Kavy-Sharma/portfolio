import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ScrollProvider, useScroll } from './context/ScrollContext';
import HomePage from './pages/HomePage';
import NotesPage from './pages/NotesPage';
import NoteDetailPage from './pages/NoteDetailPage';
import ResumePage from './pages/ResumePage';
import NotFoundPage from './pages/NotFoundPage';
import SpareKeyModal from './components/SpareKeyModal';
import CommandPalette from './components/CommandPalette';
import PortfolioTerminal from './components/PortfolioTerminal';
import './styles/global.css';

function RouteScrollSync() {
  const { pathname } = useLocation();
  const { start, stop, resize } = useScroll();

  useEffect(() => {
    const isModalRoute = pathname.startsWith('/project/') || pathname === '/room';
    if (isModalRoute) {
      document.body.style.overflow = 'hidden';
      stop();
      return;
    }

    // Unlock scroll on regular routes (/notes, /notes/:slug, /resume, etc.) and keep Lenis in sync
    if (pathname !== '/' || !document.body.classList.contains('pre')) {
      document.body.style.overflow = '';
      document.body.classList.remove('pre');
      start();
    }

    const rafId = requestAnimationFrame(() => resize());
    return () => cancelAnimationFrame(rafId);
  }, [pathname, start, stop, resize]);

  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <ScrollProvider>
        <BrowserRouter>
          <RouteScrollSync />
          <div className="portfolio-app">
            <SpareKeyModal />
            <CommandPalette />
            <PortfolioTerminal />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/project/notes" element={<Navigate to="/notes" replace />} />
              <Route path="/project/:id" element={<HomePage />} />
              <Route path="/room" element={<HomePage />} />
              <Route path="/notes" element={<NotesPage />} />
              <Route path="/notes/:slug" element={<NoteDetailPage />} />
              <Route path="/resume" element={<ResumePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
        </BrowserRouter>
      </ScrollProvider>
    </ThemeProvider>
  );
}
