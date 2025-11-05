import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Avatar } from "@heroui/avatar";
import { isAuthenticated, clearAuthData, fetchWithAuth, isTokenExpired, getToken, startStorageListener, stopStorageListener } from "../utils/auth";

const Dashboard = () => {
  const [usuario, setUsuario] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar autenticación y token expirado
    const token = getToken();
    if (!isAuthenticated() || isTokenExpired(token)) {
      clearAuthData();
      return;
    }

    // Obtener datos del usuario
    const usuarioData = JSON.parse(localStorage.getItem('usuario'));
    setUsuario(usuarioData);

    // Verificar token periódicamente cada minuto
    const interval = setInterval(() => {
      const currentToken = getToken();
      if (isTokenExpired(currentToken)) {
        clearAuthData();
      }
    }, 60000); // Cada 60 segundos

    // Iniciar listener adicional para este componente
    startStorageListener();

    return () => {
      clearInterval(interval);
      stopStorageListener();
    };
  }, []);

  const handleLogout = () => {
    clearAuthData();
    window.location.href = '/login';
  };

  const modulos = [
    {
      titulo: "Usuarios",
      descripcion: "Gestión de usuarios del sistema",
      icono: "👥",
      ruta: "/usuarios",
      color: "bg-blue-500",
      disponible: true
    },
    {
      titulo: "Empeños",
      descripcion: "Administrar empeños y contratos",
      icono: "🏦",
      ruta: "/empenios",
      color: "bg-green-500",
      disponible: true
    },
    {
      titulo: "Artículos",
      descripcion: "Gestión de artículos en empeño",
      icono: "📦",
      ruta: "/articulos",
      color: "bg-yellow-500",
      disponible: true
    },
    {
      titulo: "Tipos de Artículo",
      descripcion: "Categorías de artículos",
      icono: "🏷️",
      ruta: "/tipos-articulo",
      color: "bg-purple-500"
    },
    {
      titulo: "Préstamos",
      descripcion: "Administrar préstamos y pagos",
      icono: "💰",
      ruta: "/prestamos",
      color: "bg-red-500"
    },
    {
      titulo: "Intereses",
      descripcion: "Reportes y gestión de intereses",
      icono: "📊",
      ruta: "/intereses",
      color: "bg-indigo-500"
    }
  ];

  if (!usuario) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Sistema de Prendería</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Avatar
                  name={usuario.nombres}
                  size="sm"
                />
                <span className="text-sm font-medium text-gray-700">
                  {usuario.nombres}
                </span>
              </div>
              <Button
                color="danger"
                variant="light"
                size="sm"
                onClick={handleLogout}
              >
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Bienvenido/a, {usuario.nombres}
            </h2>
            <p className="text-gray-600">
              Gestiona tu prendería de manera eficiente
            </p>
          </div>

          {/* Grid de Módulos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modulos.map((modulo, index) => (
              <Card
                key={index}
                className={`hover:shadow-lg transition-shadow duration-200 cursor-pointer ${modulo.disponible ? '' : 'opacity-50'}`}
                onClick={() => modulo.disponible ? navigate(modulo.ruta) : null}
              >
                <CardHeader className="pb-2">
                  <div className={`w-12 h-12 rounded-lg ${modulo.color} flex items-center justify-center text-white text-xl mb-2`}>
                    {modulo.icono}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {modulo.titulo}
                  </h3>
                </CardHeader>
                <CardBody>
                  <p className="text-gray-600 text-sm">
                    {modulo.descripcion}
                  </p>
                  <div className="mt-4">
                    <Button
                      color="primary"
                      variant="flat"
                      size="sm"
                      className="w-full"
                      disabled={!modulo.disponible}
                      onClick={() => modulo.disponible && navigate(modulo.ruta)}
                    >
                      {modulo.disponible ? 'Acceder' : 'Próximamente'}
                    </Button>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          {/* Estadísticas Rápidas */}
          <div className="mt-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">
              Resumen del Sistema
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardBody className="text-center">
                  <div className="text-2xl font-bold text-blue-600">--</div>
                  <p className="text-gray-600">Empeños Activos</p>
                </CardBody>
              </Card>
              <Card>
                <CardBody className="text-center">
                  <div className="text-2xl font-bold text-green-600">--</div>
                  <p className="text-gray-600">Préstamos Vigentes</p>
                </CardBody>
              </Card>
              <Card>
                <CardBody className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">--</div>
                  <p className="text-gray-600">Artículos en Empeño</p>
                </CardBody>
              </Card>
              <Card>
                <CardBody className="text-center">
                  <div className="text-2xl font-bold text-red-600">$--</div>
                  <p className="text-gray-600">Intereses del Mes</p>
                </CardBody>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;