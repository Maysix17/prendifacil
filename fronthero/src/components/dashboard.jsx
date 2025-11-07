/**
 * COMPONENTE DASHBOARD
 *
 * Página principal del sistema de prendería que muestra un resumen
 * de todos los módulos disponibles. Permite la navegación rápida
 * a cada sección del sistema.
 *
 * Funcionalidades:
 * - Visualización de módulos disponibles
 * - Navegación directa a cada sección
 * - Interfaz responsive con tarjetas
 */

import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Avatar } from "@heroui/avatar";
import { clearAuthData, getUsuario } from "../utils/auth";

const Dashboard = () => {
  const navigate = useNavigate();
  const usuario = getUsuario();

  const handleLogout = () => {
    clearAuthData();
  };

  // Función para obtener las iniciales del usuario
  const getInitials = (nombres) => {
    if (!nombres) return 'U';
    return nombres
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .slice(0, 2);
  };

  // Configuración de módulos disponibles en el dashboard
  // Cada módulo contiene: título, descripción, ícono, ruta, color y estado de disponibilidad
  const modulos = [
    {
      titulo: "Usuarios",
      descripcion: "Gestión completa de usuarios: CRUD, búsqueda por nombre/ID, validaciones",
      icono: "👥",
      ruta: "/usuarios",
      color: "bg-blue-500",
      disponible: true
    },
    {
      titulo: "Empeños",
      descripcion: "Registro y administración de empeños con cálculo automático de intereses",
      icono: "🏦",
      ruta: "/empenios",
      color: "bg-green-500",
      disponible: true
    },
    {
      titulo: "Artículos",
      descripcion: "Gestión de artículos y tipos con control de estado (empeñado/retirado)",
      icono: "📦",
      ruta: "/articulos",
      color: "bg-yellow-500",
      disponible: true
    },
    {
      titulo: "Préstamos",
      descripcion: "Administración de préstamos con generación automática de intereses mensuales",
      icono: "💰",
      ruta: "/prestamos",
      color: "bg-red-500",
      disponible: true
    },
    {
      titulo: "Intereses",
      descripcion: "Historial de intereses, reportes acumulados y gestión por cliente/mes",
      icono: "📊",
      ruta: "/intereses",
      color: "bg-indigo-500",
      disponible: true
    },
    {
      titulo: "Reportes",
      descripcion: "Reportes estadísticos: préstamos activos, ingresos por intereses, tipos de artículo",
      icono: "📈",
      ruta: "/reportes",
      color: "bg-purple-500",
      disponible: true
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">P</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Sistema de Prendería
                </h1>
                <p className="text-sm text-gray-500">Gestión Inteligente</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {usuario && (
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{usuario.nombres}</p>
                    <p className="text-xs text-gray-500">ID: {usuario.identificacion}</p>
                  </div>
                  <Avatar
                    name={usuario.nombres}
                    size="md"
                    className="bg-gray-500 text-white font-bold"
                    showFallback
                  >
                    {getInitials(usuario.nombres)}
                  </Avatar>
                </div>
              )}
              <Button
                color="danger"
                variant="flat"
                size="sm"
                onClick={handleLogout}
                className="font-semibold"
              >
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Hero Section */}
          <div className="mb-12 text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Bienvenidos
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Gestiona tu prendería de manera eficiente con herramientas poderosas y una interfaz intuitiva
            </p>
          </div>

          {/* Grid de Módulos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {modulos.map((modulo, index) => (
              <Card
                key={index}
                className={`group hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border-0 shadow-lg bg-white/70 backdrop-blur-sm ${modulo.disponible ? '' : 'opacity-50'}`}
                onClick={() => modulo.disponible ? navigate(modulo.ruta) : null}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-14 h-14 rounded-2xl ${modulo.color} flex items-center justify-center text-white text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      {modulo.icono}
                    </div>
                    {modulo.disponible && (
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                    {modulo.titulo}
                  </h3>
                </CardHeader>
                <CardBody className="pt-0">
                  <p className="text-gray-600 text-sm leading-relaxed mb-6">
                    {modulo.descripcion}
                  </p>
                  <div className="mt-auto">
                    <Button
                      color="primary"
                      variant="flat"
                      size="sm"
                      className={`w-full font-semibold transition-all duration-300 ${
                        modulo.disponible
                          ? 'group-hover:bg-blue-600 group-hover:text-white shadow-md hover:shadow-lg'
                          : 'cursor-not-allowed'
                      }`}
                      disabled={!modulo.disponible}
                      onClick={() => modulo.disponible && navigate(modulo.ruta)}
                    >
                      {modulo.disponible ? (
                        <div className="flex items-center justify-center space-x-2">
                          <span>Acceder</span>
                          <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
                        </div>
                      ) : (
                        'Próximamente'
                      )}
                    </Button>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;