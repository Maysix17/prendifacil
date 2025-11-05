import { useState, useEffect } from "react";
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Table, TableHeader, TableBody, TableColumn, TableRow, TableCell } from "@heroui/table";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@heroui/modal";
import { Alert } from "@heroui/alert";
import { addToast } from "@heroui/toast";
import { fetchWithAuth } from "../utils/auth";

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUsuario, setSelectedUsuario] = useState(null);
  const [alert, setAlert] = useState(null);
  const { isOpen: isViewOpen, onOpen: onViewOpen, onClose: onViewClose } = useDisclosure();
  const { isOpen: isEditOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const { isOpen: isCreateOpen, onOpen: onCreateOpen, onClose: onCreateClose } = useDisclosure();

  const [formData, setFormData] = useState({
    identificacion: "",
    nombres: "",
    direccion: "",
    telefono: "",
    password: ""
  });

  const [editFormData, setEditFormData] = useState({
    identificacion: "",
    nombres: "",
    direccion: "",
    telefono: ""
  });

  // Cargar usuarios
  const loadUsuarios = async (termino = "") => {
    try {
      setLoading(true);
      const endpoint = termino
        ? `http://localhost:3001/usuario/buscar/${termino}`
        : 'http://localhost:3001/usuario/listar';

      const response = await fetchWithAuth(endpoint);
      const data = await response.json();

      if (response.ok) {
        // Filtrar usuarios para no mostrar contraseñas
        const usuariosFiltrados = (data.data || []).map(usuario => {
          const { password, ...usuarioSinPassword } = usuario;
          return usuarioSinPassword;
        });
        setUsuarios(usuariosFiltrados);
      } else {
        console.error('Error al cargar usuarios:', data.message);
        setUsuarios([]);
      }
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsuarios();
  }, []);

  // Buscar usuarios
  const handleSearch = (e) => {
    e.preventDefault();
    loadUsuarios(searchTerm);
  };

  // Crear usuario
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetchWithAuth('http://localhost:3001/usuario/registrar', {
        method: 'POST',
        body: JSON.stringify({
          identificacion: formData.identificacion,
          nombres: formData.nombres,
          direccion: formData.direccion,
          telefono: formData.telefono,
          password: formData.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        addToast({
          title: "Usuario creado",
          description: "El usuario ha sido registrado exitosamente",
          color: "success",
          timeout: 3000,
        });
        onCreateClose();
        setFormData({ identificacion: "", nombres: "", direccion: "", telefono: "", password: "" });
        loadUsuarios();
      } else {
        addToast({
          title: "Error al crear usuario",
          description: data.message || "Ha ocurrido un error",
          color: "danger",
          timeout: 3000,
        });
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    }
  };

  // Actualizar usuario
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetchWithAuth(`http://localhost:3001/usuario/actualizar/${selectedUsuario.id_usuario}`, {
        method: 'PUT',
        body: JSON.stringify(editFormData)
      });

      const data = await response.json();

      if (response.ok) {
        addToast({
          title: "Usuario actualizado",
          description: "Los cambios han sido guardados exitosamente",
          color: "success",
          timeout: 3000,
        });
        onEditClose();
        setEditFormData({ identificacion: "", nombres: "", direccion: "", telefono: "" });
        loadUsuarios();
      } else {
        addToast({
          title: "Error al actualizar",
          description: data.message || "Ha ocurrido un error",
          color: "danger",
          timeout: 3000,
        });
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    }
  };

  // Eliminar usuario
  const handleDelete = async (id) => {
    if (!confirm('¿Está seguro de eliminar este usuario?')) return;

    try {
      const response = await fetchWithAuth(`http://localhost:3001/usuario/eliminar/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (response.ok) {
        addToast({
          title: "Usuario eliminado",
          description: "El usuario ha sido eliminado del sistema",
          color: "success",
          timeout: 3000,
        });
        loadUsuarios();
      } else {
        addToast({
          title: "Error al eliminar",
          description: data.message || "Ha ocurrido un error",
          color: "danger",
          timeout: 3000,
        });
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    }
  };

  // Abrir modal de edición
  const openEditModal = (usuario) => {
    setSelectedUsuario(usuario);
    setEditFormData({
      identificacion: usuario.identificacion,
      nombres: usuario.nombres,
      direccion: usuario.direccion,
      telefono: usuario.telefono
    });
    onEditOpen();
  };

  // Abrir modal de vista
  const openViewModal = (usuario) => {
    setSelectedUsuario(usuario);
    onViewOpen();
  };

  return (
    <div className="p-6">
      {alert && (
        <Alert
          color={alert.type === 'success' ? 'success' : 'danger'}
          title={alert.type === 'success' ? 'Éxito' : 'Error'}
          description={alert.message}
          className="mb-4"
        />
      )}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
        <Button color="primary" onClick={onCreateOpen}>
          Nuevo Usuario
        </Button>
      </div>

      {/* Barra de búsqueda */}
      <Card className="mb-6">
        <CardBody>
          <form onSubmit={handleSearch} className="flex gap-4">
            <Input
              label="Buscar por nombre o identificación"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ingrese término de búsqueda"
              className="flex-1"
            />
            <Button type="submit" color="secondary">
              Buscar
            </Button>
            <Button
              type="button"
              variant="light"
              onClick={() => {
                setSearchTerm("");
                loadUsuarios();
              }}
            >
              Limpiar
            </Button>
          </form>
        </CardBody>
      </Card>

      {/* Tabla de usuarios */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Lista de Usuarios</h2>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-2 text-gray-600">Cargando usuarios...</p>
            </div>
          ) : (
            <Table aria-label="Tabla de usuarios">
              <TableHeader>
                <TableColumn>ID</TableColumn>
                <TableColumn>Identificación</TableColumn>
                <TableColumn>Nombres</TableColumn>
                <TableColumn>Teléfono</TableColumn>
                <TableColumn>Acciones</TableColumn>
              </TableHeader>
              <TableBody>
                {usuarios.map((usuario) => (
                  <TableRow key={usuario.id_usuario}>
                    <TableCell>{usuario.id_usuario}</TableCell>
                    <TableCell>{usuario.identificacion}</TableCell>
                    <TableCell>{usuario.nombres}</TableCell>
                    <TableCell>{usuario.telefono}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="light"
                          onClick={() => openViewModal(usuario)}
                        >
                          Ver
                        </Button>
                        <Button
                          size="sm"
                          color="secondary"
                          onClick={() => openEditModal(usuario)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          color="danger"
                          onClick={() => handleDelete(usuario.id_usuario)}
                        >
                          Eliminar
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardBody>
      </Card>

      {/* Modal Crear Usuario */}
      <Modal isOpen={isCreateOpen} onClose={onCreateClose}>
        <ModalContent>
          <form onSubmit={handleCreate}>
            <ModalHeader>Crear Nuevo Usuario</ModalHeader>
            <ModalBody className="space-y-4">
              <Input
                label="Identificación"
                name="identificacion"
                value={formData.identificacion}
                onChange={(e) => setFormData({...formData, identificacion: e.target.value})}
                required
                fullWidth
              />
              <Input
                label="Nombres"
                name="nombres"
                value={formData.nombres}
                onChange={(e) => setFormData({...formData, nombres: e.target.value})}
                required
                fullWidth
              />
              <Input
                label="Dirección"
                name="direccion"
                value={formData.direccion}
                onChange={(e) => setFormData({...formData, direccion: e.target.value})}
                required
                fullWidth
              />
              <Input
                label="Teléfono"
                name="telefono"
                value={formData.telefono}
                onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                required
                fullWidth
              />
              <Input
                label="Password"
                name="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                required
                fullWidth
              />
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onClick={() => {
                onCreateClose();
                setFormData({ identificacion: "", nombres: "", direccion: "", telefono: "", password: "" });
              }}>
                Cancelar
              </Button>
              <Button color="primary" type="submit">
                Crear Usuario
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      {/* Modal Ver Usuario */}
      <Modal isOpen={isViewOpen} onClose={onViewClose}>
        <ModalContent>
          <ModalHeader>Detalles del Usuario</ModalHeader>
          <ModalBody>
            {selectedUsuario && (
              <div className="space-y-2">
                <p><strong>ID:</strong> {selectedUsuario.id_usuario}</p>
                <p><strong>Identificación:</strong> {selectedUsuario.identificacion}</p>
                <p><strong>Nombres:</strong> {selectedUsuario.nombres}</p>
                <p><strong>Dirección:</strong> {selectedUsuario.direccion}</p>
                <p><strong>Teléfono:</strong> {selectedUsuario.telefono}</p>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button onClick={onViewClose}>Cerrar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal Editar Usuario */}
      <Modal isOpen={isEditOpen} onClose={onEditClose}>
        <ModalContent>
          <form onSubmit={handleUpdate}>
            <ModalHeader>Editar Usuario</ModalHeader>
            <ModalBody className="space-y-4">
              <Input
                label="Identificación"
                name="identificacion"
                value={formData.identificacion}
                onChange={(e) => setFormData({...formData, identificacion: e.target.value})}
                required
                fullWidth
              />
              <Input
                label="Nombres"
                name="nombres"
                value={formData.nombres}
                onChange={(e) => setFormData({...formData, nombres: e.target.value})}
                required
                fullWidth
              />
              <Input
                label="Dirección"
                name="direccion"
                value={formData.direccion}
                onChange={(e) => setFormData({...formData, direccion: e.target.value})}
                required
                fullWidth
              />
              <Input
                label="Teléfono"
                name="telefono"
                value={formData.telefono}
                onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                required
                fullWidth
              />
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onClick={() => {
                onEditClose();
                setEditFormData({ identificacion: "", nombres: "", direccion: "", telefono: "" });
              }}>
                Cancelar
              </Button>
              <Button color="primary" type="submit">
                Actualizar Usuario
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default Usuarios;