import { Routes, Route, Navigate } from 'react-router-dom';
import FamilyList from './FamilyList';
import FamilyForm from './FamilyForm';
import FamilyDetail from './FamilyDetail';

export default function ParishBook() {
  return (
    <Routes>
      <Route index element={<FamilyList />} />
      <Route path="nova" element={<FamilyForm />} />
      <Route path="uredi/:id" element={<FamilyForm />} />
      <Route path=":id" element={<FamilyDetail />} />
      <Route path="*" element={<Navigate to="" replace />} />
    </Routes>
  );
}
