// Importar React y ReactDOM para renderizar la aplicación
import React from "react";
import ReactDOM from "react-dom/client";
// Importar BrowserRouter para manejar el enrutamiento del lado cliente
import { BrowserRouter } from "react-router-dom";

// Importar el componente principal de la aplicación
import App from"./app.jsx";
// Importar el Provider para el manejo de estado global (posiblemente contexto)
import { Provider } from "./provider.tsx";
// Importar estilos globales de la aplicación
import "@/styles/globals.css";

// Renderizar la aplicación React en el elemento DOM con id 'root'
ReactDOM.createRoot(document.getElementById("root")!).render(
  // Envolver en StrictMode para detectar problemas potenciales en desarrollo
  <React.StrictMode>
    {/* BrowserRouter habilita el enrutamiento en la aplicación */}
    <BrowserRouter>
      {/* Provider proporciona estado global a toda la aplicación */}
      <Provider>
        {/* Componente principal que contiene todas las rutas */}
        <App />
      </Provider>
    </BrowserRouter>
  </React.StrictMode>,
);
