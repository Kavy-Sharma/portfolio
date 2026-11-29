import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import ProjectModal from '../components/ProjectModal';

export default function ProjectStoryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDark, setMode } = useTheme();

  return (
    <ProjectModal
      projectId={id}
      isOpen={true}
      onClose={() => navigate('/')}
      onOpenProject={(nextId) => navigate(`/project/${nextId}`)}
      isDark={isDark}
      onToggleTheme={(m, e) => setMode(m, e)}
      onTriggerFlag={(flagId) => {
        try {
          const flags = (localStorage.getItem('flags') || '').split(',').filter(Boolean);
          if (!flags.includes(flagId)) {
            flags.push(flagId);
            localStorage.setItem('flags', flags.join(','));
          }
        } catch (e) {}
      }}
    />
  );
}
