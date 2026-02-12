import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Dashboard from './components/Dashboard';
import StoryDigger from './components/StoryDigger';
import StructureBuilder from './components/StructureBuilder';
import PracticeMode from './components/PracticeMode';
import './styles/index.css';

const App = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/story-digger" element={<StoryDigger />} />
          <Route path="/structure-builder" element={<StructureBuilder />} />
          <Route path="/practice" element={<PracticeMode />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
