import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ParishBook from './modules/ParishBook/ParishBook';
import Vodice from './modules/Vodice/Vodice';
import ParishLetter from './modules/ParishLetter/ParishLetter';
import SermonPrep from './modules/SermonPrep/SermonPrep';
import { getItem, setItem } from './utils/storage';
import { createSampleFamilies } from './data/sampleFamilies';

function App() {
  useEffect(() => {
    const existing = getItem('parish_families');
    if (!existing || existing.length === 0) {
      setItem('parish_families', createSampleFamilies());
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="knjiga/*" element={<ParishBook />} />
          <Route path="vodice" element={<Vodice />} />
          <Route path="poslanica" element={<ParishLetter />} />
          <Route path="propoved" element={<SermonPrep />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
