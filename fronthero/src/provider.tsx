// Importar tipos de React Router para configuración de navegación
import type { NavigateOptions } from "react-router-dom";

// Importar componentes de HeroUI para el sistema de diseño
import { HeroUIProvider } from "@heroui/system";
// Importar hooks de React Router para navegación programática
import { useHref, useNavigate } from "react-router-dom";
// Importar ToastProvider para mostrar notificaciones
import { ToastProvider } from "@heroui/toast";

// Extender la configuración de tipos de React para incluir opciones de router
declare module "@react-types/shared" {
  interface RouterConfig {
    routerOptions: NavigateOptions; // Agregar opciones de navegación al router
  }
}

// Componente Provider que envuelve la aplicación con proveedores de contexto
export function Provider({ children }: { children: React.ReactNode }) {
  // Hook para obtener la función de navegación
  const navigate = useNavigate();

  return (
    // HeroUIProvider configura el sistema de navegación para componentes de HeroUI
    <HeroUIProvider navigate={navigate} useHref={useHref}>
      {/* ToastProvider habilita las notificaciones toast en la aplicación */}
      <ToastProvider />
      {/* Renderizar los componentes hijos envueltos por los proveedores */}
      {children}
    </HeroUIProvider>
  );
}
