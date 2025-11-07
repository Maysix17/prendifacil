import { useState, useEffect } from "react";
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Table, TableHeader, TableBody, TableColumn, TableRow, TableCell } from "@heroui/table";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import { addToast } from "@heroui/toast";
import axios from "axios";

const Prestamos = () => {
  // Estados para préstamos
  const [prestamos, setPrestamos] = useState([]);
  const [empenios, setEmpenios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrestamo, setSelectedPrestamo] = useState(null);


  // Estados para formularios
  const [prestamoForm, setPrestamoForm] = useState({
    empenio: "",
    valor: "",
    fecha_prestamo: "",
    estado: "activo"
  });

  const [editPrestamoForm, setEditPrestamoForm] = useState({
    empenio: "",
    valor: "",
    fecha_prestamo: "",
    estado: "activo"
  });

  // Modales
  const { isOpen: isPrestamoCreateOpen, onOpen: onPrestamoCreateOpen, onClose: onPrestamoCreateClose } = useDisclosure();
  const { isOpen: isPrestamoEditOpen, onOpen: onPrestamoEditOpen, onClose: onPrestamoEditClose } = useDisclosure();
  const { isOpen: isPrestamoViewOpen, onOpen: onPrestamoViewOpen, onClose: onPrestamoViewClose } = useDisclosure();

  // Cargar datos
  const loadPrestamos = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:3001/prestamo/listar');

      if (response.status === 200) {
        setPrestamos(response.data.data || []);
      } else {
        console.error('Error al cargar préstamos:', response.data.message);
        setPrestamos([]);
      }
    } catch (error) {
      console.error('Error cargando préstamos:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEmpenios = async () => {
    try {
      const response = await axios.get('http://localhost:3001/empenio/listar');
      if (response.status === 200) {
        setEmpenios(response.data.data || []);
      }
    } catch (error) {
      console.error('Error cargando empeños:', error);
    }
  };


  useEffect(() => {
    loadPrestamos();
    loadEmpenios();
  }, []);

  // CRUD Préstamos
  const handleCreatePrestamo = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:3001/prestamo/registrar', prestamoForm);

      if (response.status === 200) {
        addToast({
          title: "Préstamo creado",
          description: "El préstamo ha sido registrado exitosamente e intereses generados automáticamente",
          color: "success",
          timeout: 3000,
        });
        onPrestamoCreateClose();
        setPrestamoForm({ empenio: "", valor: "", fecha_prestamo: "", estado: "activo" });
        loadPrestamos();
      } else {
        addToast({
          title: "Error al crear préstamo",
          description: response.data.message || "Ha ocurrido un error",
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

  const handleUpdatePrestamo = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`http://localhost:3001/prestamo/actualizar/${selectedPrestamo.id_prestamo}`, editPrestamoForm);

      if (response.status === 200) {
        addToast({
          title: "Préstamo actualizado",
          description: "Los cambios han sido guardados exitosamente",
          color: "success",
          timeout: 3000,
        });
        onPrestamoEditClose();
        setEditPrestamoForm({ empenio: "", valor: "", fecha_prestamo: "", estado: "activo" });
        loadPrestamos();
      } else {
        addToast({
          title: "Error al actualizar",
          description: response.data.message || "Ha ocurrido un error",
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

  const handleDeletePrestamo = async (id) => {
    if (!confirm('¿Está seguro de eliminar este préstamo?')) return;

    try {
      const response = await axios.delete(`http://localhost:3001/prestamo/eliminar/${id}`);

      if (response.status === 200) {
        addToast({
          title: "Préstamo eliminado",
          description: "El préstamo ha sido eliminado del sistema",
          color: "success",
          timeout: 3000,
        });
        loadPrestamos();
      } else {
        addToast({
          title: "Error al eliminar",
          description: response.data.message || "Ha ocurrido un error",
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

  const handleMarcarLiquidado = async (id) => {
    if (!confirm('¿Está seguro de marcar este préstamo como liquidado?')) return;

    try {
      const response = await axios.put(`http://localhost:3001/prestamo/marcar-liquidado/${id}`);

      if (response.status === 200) {
        addToast({
          title: "Préstamo liquidado",
          description: "El préstamo ha sido marcado como liquidado",
          color: "success",
          timeout: 3000,
        });
        loadPrestamos();
      } else {
        addToast({
          title: "Error al liquidar",
          description: response.data.message || "Ha ocurrido un error",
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


  // Abrir modales
  const openEditPrestamoModal = (prestamo) => {
    setSelectedPrestamo(prestamo);
    setEditPrestamoForm({
      empenio: prestamo.empenio.toString(),
      valor: prestamo.valor.toString(),
      fecha_prestamo: prestamo.fecha_prestamo.split('T')[0], // Formato YYYY-MM-DD
      estado: prestamo.estado
    });
    onPrestamoEditOpen();
  };

  const openViewPrestamoModal = (prestamo) => {
    setSelectedPrestamo(prestamo);
    onPrestamoViewOpen();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Préstamos</h1>
      </div>

      <div className="space-y-6">
        {/* Barra de búsqueda y botón crear */}
        <div className="flex justify-between items-center">
          <Card className="flex-1 mr-4">
            <CardBody>
              <p className="text-gray-600">Lista de todos los préstamos registrados</p>
            </CardBody>
          </Card>
          <Button color="primary" onClick={onPrestamoCreateOpen}>
            Nuevo Préstamo
          </Button>
        </div>

        {/* Tabla de préstamos */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Lista de Préstamos</h2>
          </CardHeader>
          <CardBody>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-2 text-gray-600">Cargando préstamos...</p>
              </div>
            ) : (
              <Table aria-label="Tabla de préstamos">
                <TableHeader>
                  <TableColumn>ID</TableColumn>
                  <TableColumn>Empeño</TableColumn>
                  <TableColumn>Valor</TableColumn>
                  <TableColumn>Fecha</TableColumn>
                  <TableColumn>Estado</TableColumn>
                  <TableColumn>Acciones</TableColumn>
                </TableHeader>
                <TableBody>
                  {prestamos.map((prestamo) => (
                    <TableRow key={prestamo.id_prestamo}>
                      <TableCell>{prestamo.id_prestamo}</TableCell>
                      <TableCell>{prestamo.empenioRel?.descripcion || 'N/A'}</TableCell>
                      <TableCell>${prestamo.valor ? parseFloat(prestamo.valor).toLocaleString() : '0'}</TableCell>
                      <TableCell>{prestamo.fecha_prestamo ? new Date(prestamo.fecha_prestamo).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 text-xs rounded ${
                          prestamo.estado === 'activo' ? 'bg-green-100 text-green-800' :
                          prestamo.estado === 'liquidado' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {prestamo.estado}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="light"
                            onClick={() => openViewPrestamoModal(prestamo)}
                          >
                            Ver
                          </Button>
                          <Button
                            size="sm"
                            color="secondary"
                            onClick={() => openEditPrestamoModal(prestamo)}
                          >
                            Editar
                          </Button>
                          {prestamo.estado === 'activo' && (
                            <Button
                              size="sm"
                              color="warning"
                              onClick={() => handleMarcarLiquidado(prestamo.id_prestamo)}
                            >
                              Liquidar
                            </Button>
                          )}
                          <Button
                            size="sm"
                            color="danger"
                            onClick={() => handleDeletePrestamo(prestamo.id_prestamo)}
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
      </div>

      {/* Modal Crear Préstamo */}
      <Modal isOpen={isPrestamoCreateOpen} onClose={onPrestamoCreateClose}>
        <ModalContent>
          <form onSubmit={handleCreatePrestamo}>
            <ModalHeader>Crear Nuevo Préstamo</ModalHeader>
            <ModalBody className="space-y-4">
              <Select
                label="Empeño"
                placeholder="Selecciona un empeño"
                selectedKeys={prestamoForm.empenio ? [prestamoForm.empenio] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setPrestamoForm({...prestamoForm, empenio: selectedValue});
                }}
                required
                className="w-full"
              >
                {empenios.map((empenio) => (
                  <SelectItem key={empenio.id_empenio.toString()} textValue={`${empenio.descripcion} - ${empenio.usuarioRel?.nombres} (Tasa: ${empenio.interes}%, Meses: ${empenio.meses})`}>
                    {empenio.descripcion} - {empenio.usuarioRel?.nombres} (Tasa: {empenio.interes}%, Meses: {empenio.meses})
                  </SelectItem>
                ))}
              </Select>

              <Input
                label="Valor del Préstamo"
                type="number"
                step="0.01"
                name="valor"
                value={prestamoForm.valor}
                onChange={(e) => setPrestamoForm({...prestamoForm, valor: e.target.value})}
                required
                fullWidth
              />

              <Input
                label="Fecha del Préstamo"
                type="date"
                name="fecha_prestamo"
                value={prestamoForm.fecha_prestamo}
                onChange={(e) => setPrestamoForm({...prestamoForm, fecha_prestamo: e.target.value})}
                required
                fullWidth
              />

              <Select
                label="Estado"
                selectedKeys={prestamoForm.estado ? [prestamoForm.estado] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setPrestamoForm({...prestamoForm, estado: selectedValue});
                }}
                required
                className="w-full"
              >
                <SelectItem key="activo">Activo</SelectItem>
                <SelectItem key="liquidado">Liquidado</SelectItem>
              </Select>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onClick={() => {
                onPrestamoCreateClose();
                setPrestamoForm({ empenio: "", valor: "", fecha_prestamo: "", estado: "activo" });
              }}>
                Cancelar
              </Button>
              <Button color="primary" type="submit">
                Crear Préstamo
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      {/* Modal Ver Préstamo */}
      <Modal isOpen={isPrestamoViewOpen} onClose={onPrestamoViewClose}>
        <ModalContent>
          <ModalHeader>Detalles del Préstamo</ModalHeader>
          <ModalBody>
            {selectedPrestamo && (
              <div className="space-y-2">
                <p><strong>ID:</strong> {selectedPrestamo.id_prestamo}</p>
                <p><strong>Empeño:</strong> {selectedPrestamo.empenioRel?.descripcion}</p>
                <p><strong>Usuario:</strong> {selectedPrestamo.empenioRel?.usuarioRel?.nombres}</p>
                <p><strong>Valor:</strong> ${selectedPrestamo.valor ? parseFloat(selectedPrestamo.valor).toLocaleString() : '0'}</p>
                <p><strong>Fecha:</strong> {selectedPrestamo.fecha_prestamo ? new Date(selectedPrestamo.fecha_prestamo).toLocaleDateString() : 'N/A'}</p>
                <p><strong>Estado:</strong>
                  <span className={`ml-2 px-2 py-1 text-xs rounded ${
                    selectedPrestamo.estado === 'activo' ? 'bg-green-100 text-green-800' :
                    selectedPrestamo.estado === 'liquidado' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {selectedPrestamo.estado}
                  </span>
                </p>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button onClick={onPrestamoViewClose}>Cerrar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal Editar Préstamo */}
      <Modal isOpen={isPrestamoEditOpen} onClose={onPrestamoEditClose}>
        <ModalContent>
          <form onSubmit={handleUpdatePrestamo}>
            <ModalHeader>Editar Préstamo</ModalHeader>
            <ModalBody className="space-y-4">
              <Select
                label="Empeño"
                placeholder="Selecciona un empeño"
                selectedKeys={editPrestamoForm.empenio ? [editPrestamoForm.empenio] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setEditPrestamoForm({...editPrestamoForm, empenio: selectedValue});
                }}
                required
                className="w-full"
              >
                {empenios.map((empenio) => (
                  <SelectItem key={empenio.id_empenio.toString()} textValue={`${empenio.descripcion} - ${empenio.usuarioRel?.nombres} (Tasa: ${empenio.interes}%, Meses: ${empenio.meses})`}>
                    {empenio.descripcion} - {empenio.usuarioRel?.nombres} (Tasa: {empenio.interes}%, Meses: {empenio.meses})
                  </SelectItem>
                ))}
              </Select>

              <Input
                label="Valor del Préstamo"
                type="number"
                step="0.01"
                name="valor"
                value={editPrestamoForm.valor}
                onChange={(e) => setEditPrestamoForm({...editPrestamoForm, valor: e.target.value})}
                required
                fullWidth
              />

              <Input
                label="Fecha del Préstamo"
                type="date"
                name="fecha_prestamo"
                value={editPrestamoForm.fecha_prestamo}
                onChange={(e) => setEditPrestamoForm({...editPrestamoForm, fecha_prestamo: e.target.value})}
                required
                fullWidth
              />

              <Select
                label="Estado"
                selectedKeys={editPrestamoForm.estado ? [editPrestamoForm.estado] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setEditPrestamoForm({...editPrestamoForm, estado: selectedValue});
                }}
                required
                className="w-full"
              >
                <SelectItem key="activo">Activo</SelectItem>
                <SelectItem key="liquidado">Liquidado</SelectItem>
              </Select>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onClick={() => {
                onPrestamoEditClose();
                setEditPrestamoForm({ empenio: "", valor: "", fecha_prestamo: "", estado: "activo" });
              }}>
                Cancelar
              </Button>
              <Button color="primary" type="submit">
                Actualizar Préstamo
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default Prestamos;