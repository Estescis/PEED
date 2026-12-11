import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Sistema global de notificaciones
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Layout de mi Index
import Layout from './components/Layout';

// Componentes de mi Index
import Home from './components/Home';

// Componentes de navegación
import Support from './components/Support';
import About from './components/About';
import Notices from './components/Notices';
import Functions from './components/Functions';

// Componentes externos
import Login from './components/Login';
import Register from './components/Register';

// Componentes Dashboard
import Dashboard from './components/dashboard/Dashboard';

// Componente de ruta protegida
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>

      {/* Contenedor global de notificaciones */}
      <ToastContainer
        position="top-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      <Routes>

        {/* Navegación principal */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="support" element={<Support />} />
          <Route path="about" element={<About />} />
          <Route path="notices" element={<Notices />} />
          <Route path="functions" element={<Functions />} />
        </Route>

        {/* Rutas externas al Layout */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard protegido */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

      </Routes>
    </Router>
  );
}

export default App;