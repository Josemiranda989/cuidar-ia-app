import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import RequireAuth from './components/RequireAuth.jsx';
import { CurrentPersonaProvider } from './context/CurrentPersonaContext';
import HoyPage from './pages/HoyPage';
import VademecumPage from './pages/VademecumPage';
import FichaMedicaPage from './pages/FichaMedicaPage';
import LoginPage from './pages/LoginPage.jsx';
import LandingPage from './pages/LandingPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PersonaPage from './pages/PersonaPage';

function App() {
  return (
    <Routes>
      <Route index element={<LandingPage />} />
      <Route path="login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<CurrentPersonaProvider><Layout /></CurrentPersonaProvider>}>
          <Route path="hoy" element={<HoyPage />} />
          <Route path="medicaciones" element={<VademecumPage />} />
          <Route path="ficha-medica" element={<FichaMedicaPage />} />
          <Route path="personas" element={<PersonaPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
