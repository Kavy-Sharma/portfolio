import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ScrollProvider } from './context/ScrollContext';
import HomePage from './pages/HomePage';
import NotesPage from './pages/NotesPage';
import NoteDetailPage from './pages/NoteDetailPage';
import ResumePage from './pages/ResumePage';
import NotFoundPage from './pages/NotFoundPage';
import SpareKeyModal from './components/SpareKeyModal';
import './styles/global.css';

export default function App() {
  return (
    <ThemeProvider>
      <ScrollProvider>
        <BrowserRouter>
          <div className="portfolio-app">
            <SpareKeyModal />
            <Routes>
              <Route path="/" element={<HomePage />} />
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
