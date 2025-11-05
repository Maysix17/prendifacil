import { useState, useEffect } from "react";
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Table, TableHeader, TableBody, TableColumn, TableRow, TableCell } from "@heroui/table";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import { addToast } from "@heroui/toast";
import { fetchWithAuth } from "../utils/auth";

const Empenios = () => {
  const [empenios, setEmpenios] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmpenio, setSelectedEmpenio] = useState(null);
  const { isOpen: isViewOpen, onOpen: onViewOpen, onClose: onViewClose } = useDisclosure();
  const { isOpen: isEditOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const { isOpen: isCreateOpen, onOpen: onCreateOpen, onClose: onCreateClose } = useDisclosure();

  const [formData, setFormData] = useState({
    usuario: "",
    descripcion: "",
    interes: "",
    meses: ""
  });

  const [editFormData, setEditFormData] = useState({
    usuario: "",
    descripcion: "",
    interes: "",
    meses: ""
  });

  // Cargar empeños
  const loadEmpenios = async (termino = "") => {
    try {
      setLoading(true);
      const endpoint = termino
        ? `http://localhost:3001/empenio/buscar/${termino}`
        : 'http://localhost:3001/empenio/listar';

      const response = await fetchWithAuth(endpoint);
      const data = await response.json();

      if (response.ok) {
        setEmpenios(data.data || []);
      } else {
        console.error('Error al cargar empeños:', data.message);
        setEmpenios([]);
      }
    } catch (error) {
      console.error('Error cargando empeños:', error);
    } finally {
      setLoading(false);
    }
  };

  // Cargar usuarios para el select
  const loadUsuarios = async () => {
    try {
      const response = await fetchWithAuth('http://localhost:3001/usuario/listar');
      const data = await response.json();
      if (response.ok) {
        setUsuarios(data.data || []);
      }
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    }
  };

  useEffect(() => {
    loadEmpenios();
    loadUsuarios();
  }, []);

  // Buscar empeños
  const handleSearch = (e) => {
    e.preventDefault();
    loadEmpenios(searchTerm);
  };


  // Crear empeño
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetchWithAuth('http://localhost:3001/empenio/registrar', {
        method: 'POST',
        body: JSON.stringify({
          usuario: formData.usuario,
          descripcion: formData.descripcion,
          interes: formData.interes,
          meses: formData.meses
        })
      });

      const data = await response.json();

      if (response.ok) {
        addToast({
          title: "Empeño creado",
          description: "El empeño ha sido registrado exitosamente",
          color: "success",
          timeout: 3000,
        });
        onCreateClose();
        setFormData({ usuario: "", descripcion: "", interes: "", meses: "", articulos: [] });
        loadEmpenios();
      } else {
        addToast({
          title: "Error al crear empeño",
          description: data.message || "Ha ocurrido un error",
          color: "danger",
          timeout: 3000,
        });
      }
    } catch (error) {
      console.error('Error:', error);
      addToast({
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor",
        color: "danger",
        timeout: 3000,
      });
    }
  };

  // Actualizar empeño
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetchWithAuth(`http://localhost:3001/empenio/actualizar/${selectedEmpenio.id_empenio}`, {
        method: 'PUT',
        body: JSON.stringify(editFormData)
      });

      const data = await response.json();

      if (response.ok) {
        addToast({
          title: "Empeño actualizado",
          description: "Los cambios han sido guardados exitosamente",
          color: "success",
          timeout: 3000,
        });
        onEditClose();
        setEditFormData({ usuario: "", descripcion: "", interes: "", meses: "" });
        loadEmpenios();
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
      addToast({
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor",
        color: "danger",
        timeout: 3000,
      });
    }
  };

  // Eliminar empeño
  const handleDelete = async (id) => {
    if (!confirm('¿Está seguro de eliminar este empeño?')) return;

    try {
      const response = await fetchWithAuth(`http://localhost:3001/empenio/eliminar/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (response.ok) {
        addToast({
          title: "Empeño eliminado",
          description: "El empeño ha sido eliminado del sistema",
          color: "success",
          timeout: 3000,
        });
        loadEmpenios();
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
      addToast({
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor",
        color: "danger",
        timeout: 3000,
      });
    }
  };

  // Abrir modal de edición
  const openEditModal = (empenio) => {
    setSelectedEmpenio(empenio);
    setEditFormData({
      usuario: empenio.usuario.toString(),
      descripcion: empenio.descripcion,
      interes: empenio.interes.toString(),
      meses: empenio.meses.toString()
    });
    onEditOpen();
  };

  // Abrir modal de vista
  const openViewModal = (empenio) => {
    setSelectedEmpenio(empenio);
    onViewOpen();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Empeños</h1>
        <Button color="primary" onClick={onCreateOpen}>
          Nuevo Empeño
        </Button>
      </div>

      {/* Barra de búsqueda */}
      <Card className="mb-6">
        <CardBody>
          <form onSubmit={handleSearch} className="flex gap-4">
            <Input
              label="Buscar por descripción o usuario"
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
                loadEmpenios();
              }}
            >
              Limpiar
            </Button>
          </form>
        </CardBody>
      </Card>

      {/* Tabla de empeños */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Lista de Empeños</h2>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-2 text-gray-600">Cargando empeños...</p>
            </div>
          ) : (
            <Table aria-label="Tabla de empeños">
              <TableHeader>
                <TableColumn>ID</TableColumn>
                <TableColumn>Usuario</TableColumn>
                <TableColumn>Descripción</TableColumn>
                <TableColumn>Interés (%)</TableColumn>
                <TableColumn>Meses</TableColumn>
                <TableColumn>Artículos</TableColumn>
                <TableColumn>Acciones</TableColumn>
              </TableHeader>
              <TableBody>
                {empenios.map((empenio) => (
                  <TableRow key={empenio.id_empenio}>
                    <TableCell>{empenio.id_empenio}</TableCell>
                    <TableCell>{empenio.usuarioRel?.nombres || 'N/A'}</TableCell>
                    <TableCell>{empenio.descripcion}</TableCell>
                    <TableCell>{empenio.interes}%</TableCell>
                    <TableCell>{empenio.meses}</TableCell>
                    <TableCell>{empenio.articulos?.length || 0}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="light"
                          onClick={() => openViewModal(empenio)}
                        >
                          Ver
                        </Button>
                        <Button
                          size="sm"
                          color="secondary"
                          onClick={() => openEditModal(empenio)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          color="danger"
                          onClick={() => handleDelete(empenio.id_empenio)}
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

      {/* Modal Crear Empeño */}
      <Modal isOpen={isCreateOpen} onClose={onCreateClose}>
        <ModalContent>
          <form onSubmit={handleCreate}>
            <ModalHeader>Crear Nuevo Empeño</ModalHeader>
            <ModalBody className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="Usuario"
                  placeholder="Selecciona un usuario"
                  selectedKeys={formData.usuario ? [formData.usuario] : []}
                  onSelectionChange={(keys) => {
                    const selectedValue = Array.from(keys)[0];
                    setFormData({...formData, usuario: selectedValue});
                  }}
                  required
                >
                  {usuarios.map((usuario) => (
                    <SelectItem key={usuario.id_usuario.toString()}>
                      {usuario.nombres} - {usuario.identificacion}
                    </SelectItem>
                  ))}
                </Select>

                <Input
                  label="Descripción"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  required
                  fullWidth
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Interés (%)"
                  name="interes"
                  type="number"
                  step="0.01"
                  value={formData.interes}
                  onChange={(e) => setFormData({...formData, interes: e.target.value})}
                  required
                  fullWidth
                />

                <Input
                  label="Meses"
                  name="meses"
                  type="number"
                  value={formData.meses}
                  onChange={(e) => setFormData({...formData, meses: e.target.value})}
                  required
                  fullWidth
                />
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onClick={() => {
                onCreateClose();
                setFormData({ usuario: "", descripcion: "", interes: "", meses: "" });
              }}>
                Cancelar
              </Button>
              <Button color="primary" type="submit">
                Crear Empeño
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      {/* Modal Ver Empeño */}
      <Modal isOpen={isViewOpen} onClose={onViewClose} size="3xl">
        <ModalContent>
          <ModalHeader>Detalles del Empeño</ModalHeader>
          <ModalBody>
            {selectedEmpenio && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p><strong>ID:</strong> {selectedEmpenio.id_empenio}</p>
                    <p><strong>Usuario:</strong> {selectedEmpenio.usuarioRel?.nombres} ({selectedEmpenio.usuarioRel?.identificacion})</p>
                    <p><strong>Descripción:</strong> {selectedEmpenio.descripcion}</p>
                  </div>
                  <div>
                    <p><strong>Interés:</strong> {selectedEmpenio.interes}%</p>
                    <p><strong>Meses:</strong> {selectedEmpenio.meses}</p>
                    <p><strong>Interés Total:</strong> {(selectedEmpenio.interes * selectedEmpenio.meses).toFixed(2)}%</p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-2">Artículos ({selectedEmpenio.articulos?.length || 0})</h3>
                  {selectedEmpenio.articulos?.length > 0 ? (
                    <div className="space-y-2">
                      {selectedEmpenio.articulos.map((art, index) => (
                        <div key={index} className="bg-gray-50 p-3 rounded">
                          <div className="flex justify-between">
                            <div>
                              <span className="font-medium">{art.tipoRel?.nombres || 'Tipo desconocido'}</span>
                              <span className={`ml-2 px-2 py-1 text-xs rounded ${
                                art.estado === 'empeñado' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                              }`}>
                                {art.estado}
                              </span>
                            </div>
                          </div>
                          <p className="text-gray-600 mt-1">{art.descripcion}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No hay artículos asociados</p>
                  )}
                </div>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button onClick={onViewClose}>Cerrar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal Editar Empeño */}
      <Modal isOpen={isEditOpen} onClose={onEditClose}>
        <ModalContent>
          <form onSubmit={handleUpdate}>
            <ModalHeader>Editar Empeño</ModalHeader>
            <ModalBody className="space-y-4">
              <Select
                label="Usuario"
                placeholder="Selecciona un usuario"
                selectedKeys={editFormData.usuario ? [editFormData.usuario] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setEditFormData({...editFormData, usuario: selectedValue});
                }}
                required
              >
                {usuarios.map((usuario) => (
                  <SelectItem key={usuario.id_usuario.toString()}>
                    {usuario.nombres} - {usuario.identificacion}
                  </SelectItem>
                ))}
              </Select>

              <Input
                label="Descripción"
                name="descripcion"
                value={editFormData.descripcion}
                onChange={(e) => setEditFormData({...editFormData, descripcion: e.target.value})}
                required
                fullWidth
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Interés (%)"
                  name="interes"
                  type="number"
                  step="0.01"
                  value={editFormData.interes}
                  onChange={(e) => setEditFormData({...editFormData, interes: e.target.value})}
                  required
                  fullWidth
                />

                <Input
                  label="Meses"
                  name="meses"
                  type="number"
                  value={editFormData.meses}
                  onChange={(e) => setEditFormData({...editFormData, meses: e.target.value})}
                  required
                  fullWidth
                />
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onClick={() => {
                onEditClose();
                setEditFormData({ usuario: "", descripcion: "", interes: "", meses: "" });
              }}>
                Cancelar
              </Button>
              <Button color="primary" type="submit">
                Actualizar Empeño
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default Empenios;