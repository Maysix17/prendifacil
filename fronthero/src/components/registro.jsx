import { useState } from "react";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Card, CardHeader, CardBody, CardFooter } from "@heroui/card";

const Registro = () => {
  const [formData, setFormData] = useState({
    identificacion: "",
    nombres: "",
    direccion: "",
    telefono: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:3001/usuario/registrar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Usuario registrado exitosamente!');
        // Redirigir al login
        window.location.href = "/login";
      } else {
        setError(data.message || "Error en el registro");
      }
    } catch (error) {
      setError("Error de conexión");
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-col items-center">
          <h1 className="text-2xl font-bold text-center">
            Sistema de Prendería
          </h1>
          <p className="text-gray-600">Registro de Usuario</p>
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
              label="Nombres"
              name="nombres"
              value={formData.nombres}
              onChange={handleChange}
              placeholder="Ingresa tus nombres completos"
              required
              fullWidth
            />

            <Input
              label="Dirección"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              placeholder="Ingresa tu dirección"
              required
              fullWidth
            />

            <Input
              label="Teléfono"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="Ingresa tu teléfono"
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

          <CardFooter className="flex justify-center">
            <Button
              type="submit"
              color="primary"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading ? "Registrando..." : "Registrar Usuario"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default Registro;
