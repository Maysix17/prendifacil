import { Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import Login from "./components/login";
import Registro from "./components/registro";
import Dashboard from "./components/dashboard";
import Usuarios from "./components/usuarios";
import Empenios from "./components/empenios";
import Articulos from "./components/articulos";
import { startStorageListener, stopStorageListener } from "./utils/auth";

function App() {
  useEffect(() => {
    // Iniciar listener para detectar eliminación externa del token
    startStorageListener();

    // Limpiar listener al desmontar
    return () => {
      stopStorageListener();
    };
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/usuarios" element={<Usuarios />} />
      <Route path="/empenios" element={<Empenios />} />
      <Route path="/articulos" element={<Articulos />} />
    </Routes>
  );
}

export default App;
