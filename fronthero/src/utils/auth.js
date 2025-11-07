// Utilidades para manejo de autenticación en el frontend

// Función para obtener el token JWT del localStorage
export const getToken = () => {
  return localStorage.getItem('token');
};

// Función para obtener los datos del usuario autenticado del localStorage
export const getUsuario = () => {
  const usuario = localStorage.getItem('usuario');
  return usuario ? JSON.parse(usuario) : null; // Parsear JSON si existe, sino retornar null
};

// Función para guardar los datos de autenticación en localStorage
export const setAuthData = (token, usuario) => {
  localStorage.setItem('token', token); // Guardar token JWT
  localStorage.setItem('usuario', JSON.stringify(usuario)); // Guardar datos del usuario como JSON
};

// Función para limpiar los datos de autenticación y redirigir al login
export const clearAuthData = () => {
  localStorage.removeItem('token'); // Eliminar token
  localStorage.removeItem('usuario'); // Eliminar datos del usuario
  // Forzar recarga de la página para limpiar el estado de la aplicación
  window.location.href = '/login';
};

// Variable para almacenar el listener de cambios en localStorage
let storageListener = null;

// Función para iniciar el listener que detecta eliminación externa del token
export const startStorageListener = () => {
  if (storageListener) return; // Ya está activo el listener

  // Crear función listener que se ejecuta cuando cambia el localStorage
  storageListener = (e) => {
    // Si se elimina el token o usuario del localStorage desde otra pestaña/ventana
    if ((e.key === 'token' || e.key === 'usuario') && e.oldValue && !e.newValue) {
      console.log('Token eliminado externamente, cerrando sesión...');
      // Pequeño delay para evitar loops infinitos
      setTimeout(() => {
        // Verificar nuevamente que no hay token o usuario
        if (!getToken() || !getUsuario()) {
          clearAuthData(); // Limpiar datos y redirigir
        }
      }, 100);
    }
  };

  // Agregar el listener al evento 'storage' de la ventana
  window.addEventListener('storage', storageListener);
};

// Función para detener el listener de cambios en localStorage
export const stopStorageListener = () => {
  if (storageListener) {
    // Remover el listener del evento 'storage'
    window.removeEventListener('storage', storageListener);
    storageListener = null; // Limpiar la referencia
  }
};

// Función para verificar si el usuario está autenticado
export const isAuthenticated = () => {
  const token = getToken();
  const usuario = getUsuario();
  return token && usuario; // Retorna true si ambos existen
};

// Función para verificar si el token JWT está expirado
export const isTokenExpired = (token) => {
  if (!token) return true; // Si no hay token, se considera expirado

  try {
    // Decodificar el payload del JWT (parte intermedia entre los puntos)
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000; // Tiempo actual en segundos
    return payload.exp < currentTime; // Comparar con tiempo de expiración
  } catch (error) {
    return true; // Si hay error al decodificar, considerar expirado
  }
};

// Función para hacer peticiones HTTP autenticadas al backend
export const fetchWithAuth = async (url, options = {}) => {
  const token = getToken(); // Obtener token del localStorage

  if (!token) {
    clearAuthData(); // Limpiar datos de autenticación
    throw new Error('No hay token de autenticación');
  }

  // Verificar si el token está expirado antes de hacer la petición
  if (isTokenExpired(token)) {
    clearAuthData(); // Limpiar datos y redirigir al login
    throw new Error('Token expirado');
  }

  // Configurar headers con autenticación
  const headers = {
    'Content-Type': 'application/json', // Tipo de contenido JSON
    'Authorization': `Bearer ${token}`, // Header de autorización con token
    ...options.headers // Unir con headers adicionales si los hay
  };

  // Hacer la petición fetch con los headers de autenticación
  const response = await fetch(url, {
    ...options, // Opciones adicionales (method, body, etc.)
    headers // Headers configurados
  });

  // Si el servidor responde con 401 (no autorizado), limpiar sesión
  if (response.status === 401) {
    clearAuthData(); // Limpiar datos y redirigir al login
    throw new Error('Sesión expirada');
  }

  return response; // Retornar la respuesta de la petición
};