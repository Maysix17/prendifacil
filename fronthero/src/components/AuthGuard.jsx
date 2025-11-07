import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated, startStorageListener } from '../utils/auth';

const AuthGuard = ({ children }) => {
  const navigate = useNavigate();

  useEffect(() => {
    // Iniciar el listener para cambios en localStorage
    startStorageListener();

    // Verificar autenticación al montar el componente
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }
  }, [navigate]);

  // Si no está autenticado, no renderizar nada (el useEffect redirigirá)
  if (!isAuthenticated()) {
    return null;
  }

  // Si está autenticado, renderizar los componentes hijos
  return children;
};

export default AuthGuard;