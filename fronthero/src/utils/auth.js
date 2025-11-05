// Utilidades para manejo de autenticación
export const getToken = () => {
  return localStorage.getItem('token');
};

export const getUsuario = () => {
  const usuario = localStorage.getItem('usuario');
  return usuario ? JSON.parse(usuario) : null;
};

export const setAuthData = (token, usuario) => {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
};

export const clearAuthData = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  // Forzar recarga para limpiar estado de la aplicación
  window.location.href = '/login';
};

// Escuchar cambios en localStorage para detectar eliminación externa del token
let storageListener = null;

export const startStorageListener = () => {
  if (storageListener) return; // Ya está activo

  storageListener = (e) => {
    // Si se elimina el token o usuario del localStorage
    if ((e.key === 'token' || e.key === 'usuario') && e.oldValue && !e.newValue) {
      console.log('Token eliminado externamente, cerrando sesión...');
      // Pequeño delay para evitar loops
      setTimeout(() => {
        if (!getToken() || !getUsuario()) {
          clearAuthData();
        }
      }, 100);
    }
  };

  window.addEventListener('storage', storageListener);
};

export const stopStorageListener = () => {
  if (storageListener) {
    window.removeEventListener('storage', storageListener);
    storageListener = null;
  }
};

export const isAuthenticated = () => {
  const token = getToken();
  const usuario = getUsuario();
  return token && usuario;
};

// Función para verificar si el token está expirado
export const isTokenExpired = (token) => {
  if (!token) return true;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch (error) {
    return true;
  }
};

// Función para hacer peticiones autenticadas
export const fetchWithAuth = async (url, options = {}) => {
  const token = getToken();

  if (!token) {
    clearAuthData();
    throw new Error('No hay token de autenticación');
  }

  // Verificar si el token está expirado antes de hacer la petición
  if (isTokenExpired(token)) {
    clearAuthData();
    throw new Error('Token expirado');
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...options.headers
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  // Si el token expiró o es inválido, redirigir al login
  if (response.status === 401) {
    clearAuthData();
    throw new Error('Sesión expirada');
  }

  return response;
};