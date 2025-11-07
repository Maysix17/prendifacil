// Importar componentes necesarios de React Router para el enrutamiento
import { Route, Routes } from "react-router-dom";
// Importar componentes de las páginas del dashboard
import Dashboard from "./components/dashboard"; // Página principal del dashboard
import Usuarios from "./components/usuarios"; // Gestión de usuarios
import Empenios from "./components/empenios"; // Gestión de empeños
import Articulos from "./components/articulos"; // Gestión de artículos
import Prestamos from "./components/prestamos"; // Gestión de préstamos
import Intereses from "./components/intereses"; // Gestión de intereses
import Reportes from "./components/reportes"; // Reportes del sistema
import Login from "./components/login"; // Componente de login
import Registro from "./components/registro"; // Componente de registro
import AuthGuard from "./components/AuthGuard"; // Componente de protección de rutas

// Componente principal de la aplicación que define las rutas
function App() {
  return (
    // Definir todas las rutas de la aplicación usando React Router
    <Routes>
      <Route path="/login" element={<Login />} /> {/* Ruta de login */}
      <Route path="/registro" element={<Registro />} /> {/* Ruta de registro */}
      <Route path="/" element={<AuthGuard><Dashboard /></AuthGuard>} /> {/* Ruta raíz - dashboard protegida */}
      <Route path="/dashboard" element={<AuthGuard><Dashboard /></AuthGuard>} /> {/* Ruta explícita del dashboard protegida */}
      <Route path="/usuarios" element={<AuthGuard><Usuarios /></AuthGuard>} /> {/* Gestión de usuarios protegida */}
      <Route path="/empenios" element={<AuthGuard><Empenios /></AuthGuard>} /> {/* Gestión de empeños protegida */}
      <Route path="/articulos" element={<AuthGuard><Articulos /></AuthGuard>} /> {/* Gestión de artículos protegida */}
      <Route path="/prestamos" element={<AuthGuard><Prestamos /></AuthGuard>} /> {/* Gestión de préstamos protegida */}
      <Route path="/intereses" element={<AuthGuard><Intereses /></AuthGuard>} /> {/* Gestión de intereses protegida */}
      <Route path="/reportes" element={<AuthGuard><Reportes /></AuthGuard>} /> {/* Reportes del sistema protegidos */}
    </Routes>
  );
}

export default App;
