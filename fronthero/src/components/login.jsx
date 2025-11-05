import { useState } from "react";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Card, CardHeader, CardBody, CardFooter } from "@heroui/card";
import { setAuthData } from "../utils/auth";

const Login = () => {
  const [formData, setFormData] = useState({
    identificacion: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch('http://localhost:3001/usuario/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        // Guardar datos de autenticación
        setAuthData(data.data.token, data.data.usuario);
        // Redirigir al dashboard
        window.location.href = '/dashboard';
      } else {
        setError(data.message || 'Error en el login');
      }
    } catch (error) {
      setError('Error de conexión');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-col items-center">
          <h1 className="text-2xl font-bold text-center">Sistema de Prendería</h1>
          <p className="text-gray-600">Iniciar Sesión</p>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardBody className="space-y-4">
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <Input
              label="Identificación"
              name="identificacion"
              value={formData.identificacion}
              onChange={handleChange}
              placeholder="Ingresa tu identificación"
              required
              fullWidth
            />

            <Input
              label="Contraseña"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Ingresa tu contraseña"
              required
              fullWidth
            />
          </CardBody>

          <CardFooter className="flex flex-col space-y-2">
            <Button
              type="submit"
              color="primary"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </Button>
            <Button
              type="button"
              variant="light"
              size="sm"
              onClick={() => window.location.href = "/registro"}
              className="w-full"
            >
              ¿No tienes cuenta? Regístrate
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default Login;