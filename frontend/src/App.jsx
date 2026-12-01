import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import RequireAuth from './components/RequireAuth.jsx';
import { CurrentPersonaProvider } from './context/CurrentPersonaContext';
import HoyPage from './pages/HoyPage';
import VademecumPage from './pages/VademecumPage';
import FichaMedicaPage from './pages/FichaMedicaPage';
import LoginPage from './pages/LoginPage.jsx';
import PersonaPage from './pages/PersonaPage';

function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<CurrentPersonaProvider><Layout /></CurrentPersonaProvider>}>
          <Route index element={<Navigate to="/medicaciones" replace />} />
          <Route path="hoy" element={<HoyPage />} />
          <Route path="medicaciones" element={<VademecumPage />} />
          <Route path="ficha-medica" element={<FichaMedicaPage />} />
          <Route path="personas" element={<PersonaPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
