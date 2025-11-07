/**
 * COMPONENTE ARTICULOS
 *
 * Gestión completa de artículos y tipos de artículo en el sistema de prendería.
 * Permite CRUD completo de artículos con asociación a empeños y tipos,
 * así como gestión de tipos de artículo.
 *
 * Funcionalidades:
 * - Listado, creación, edición y eliminación de artículos
 * - Asociación de artículos con empeños y tipos
 * - Gestión de estados (empeñado/retirado)
 * - Búsqueda por descripción o tipo
 * - Gestión completa de tipos de artículo
 * - Interfaz con pestañas para separar artículos y tipos
 */

import { useState, useEffect } from "react"; // Hooks de React para estado y efectos
// Importar componentes de HeroUI para la interfaz
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Table, TableHeader, TableBody, TableColumn, TableRow, TableCell } from "@heroui/table";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import { Tabs, Tab } from "@heroui/tabs";
import { addToast } from "@heroui/toast"; // Para mostrar notificaciones
import axios from "axios"; // Cliente HTTP para peticiones al backend

// Componente principal para gestión de artículos
const Articulos = () => {
  // Estados para gestión de artículos
  const [articulos, setArticulos] = useState([]); // Lista de artículos
  const [empenios, setEmpenios] = useState([]); // Lista de empeños disponibles
  const [tiposArticulo, setTiposArticulo] = useState([]); // Lista de tipos de artículo
  const [loading, setLoading] = useState(true); // Estado de carga
  const [searchTerm, setSearchTerm] = useState(""); // Término de búsqueda
  const [selectedArticulo, setSelectedArticulo] = useState(null); // Artículo seleccionado para editar/ver

  // Estados para gestión de tipos de artículo
  const [tiposArticuloList, setTiposArticuloList] = useState([]); // Lista completa de tipos
  const [selectedTipoArticulo, setSelectedTipoArticulo] = useState(null); // Tipo seleccionado para editar

  // Estados para formularios de artículos
  const [articuloForm, setArticuloForm] = useState({
    empenio: "", // ID del empeño asociado
    tipo: "", // ID del tipo de artículo
    descripcion: "", // Descripción del artículo
    estado: "empeñado" // Estado inicial
  });

  const [editArticuloForm, setEditArticuloForm] = useState({
    empenio: "",
    tipo: "",
    descripcion: "",
    estado: "empeñado"
  });

  // Estados para formularios de tipos de artículo
  const [tipoArticuloForm, setTipoArticuloForm] = useState({
    nombres: "" // Nombre del tipo de artículo
  });

  const [editTipoArticuloForm, setEditTipoArticuloForm] = useState({
    nombres: ""
  });

  // Estados para controlar la apertura/cierre de modales usando useDisclosure de HeroUI
  const { isOpen: isArticuloCreateOpen, onOpen: onArticuloCreateOpen, onClose: onArticuloCreateClose } = useDisclosure();
  const { isOpen: isArticuloEditOpen, onOpen: onArticuloEditOpen, onClose: onArticuloEditClose } = useDisclosure();
  const { isOpen: isArticuloViewOpen, onOpen: onArticuloViewOpen, onClose: onArticuloViewClose } = useDisclosure();
  const { isOpen: isTipoCreateOpen, onOpen: onTipoCreateOpen, onClose: onTipoCreateClose } = useDisclosure();
  const { isOpen: isTipoEditOpen, onOpen: onTipoEditOpen, onClose: onTipoEditClose } = useDisclosure();

  // Función para cargar artículos desde el backend
  const loadArticulos = async (termino = "") => {
    try {
      setLoading(true); // Activar estado de carga
      // Determinar endpoint según si hay búsqueda o no
      const endpoint = termino
        ? `http://localhost:3001/articulo/buscar/${termino}` // Endpoint de búsqueda
        : 'http://localhost:3001/articulo/listar'; // Endpoint general

      const response = await axios.get(endpoint); // Petición GET al backend

      if (response.status === 200) {
        setArticulos(response.data.data || []); // Actualizar estado con datos
      } else {
        console.error('Error al cargar artículos:', response.data.message);
        setArticulos([]); // Limpiar lista en caso de error
      }
    } catch (error) {
      console.error('Error cargando artículos:', error);
    } finally {
      setLoading(false); // Desactivar estado de carga
    }
  };

  // Función para cargar lista de empeños disponibles
  const loadEmpenios = async () => {
    try {
      const response = await axios.get('http://localhost:3001/empenio/listar');
      if (response.status === 200) {
        setEmpenios(response.data.data || []); // Actualizar lista de empeños
      }
    } catch (error) {
      console.error('Error cargando empeños:', error);
    }
  };

  // Función para cargar tipos de artículo
  const loadTiposArticulo = async () => {
    try {
      const response = await axios.get('http://localhost:3001/tipoarticulo/listar');
      if (response.status === 200) {
        setTiposArticulo(response.data.data || []); // Para selects en formularios
        setTiposArticuloList(response.data.data || []); // Para tabla de tipos
      }
    } catch (error) {
      console.error('Error cargando tipos de artículo:', error);
    }
  };

  // useEffect para cargar datos iniciales al montar el componente
  useEffect(() => {
    loadArticulos(); // Cargar artículos
    loadEmpenios(); // Cargar empeños
    loadTiposArticulo(); // Cargar tipos de artículo
  }, []);

  // Función para manejar búsqueda de artículos
  const handleSearch = (e) => {
    e.preventDefault(); // Prevenir recarga de página
    loadArticulos(searchTerm); // Cargar artículos con filtro de búsqueda
  };

  // Funciones CRUD para Artículos

  // Función para crear un nuevo artículo
  const handleCreateArticulo = async (e) => {
    e.preventDefault(); // Prevenir comportamiento por defecto del formulario
    try {
      // Enviar datos del formulario al backend
      const response = await axios.post('http://localhost:3001/articulo/registrar', articuloForm);

      if (response.status === 200) {
        // Mostrar notificación de éxito
        addToast({
          title: "Artículo creado",
          description: "El artículo ha sido registrado exitosamente",
          color: "success",
          timeout: 3000,
        });
        onArticuloCreateClose(); // Cerrar modal
        setArticuloForm({ empenio: "", tipo: "", descripcion: "", estado: "empeñado" }); // Limpiar formulario
        loadArticulos(); // Recargar lista de artículos
      } else {
        // Mostrar error del backend
        addToast({
          title: "Error al crear artículo",
          description: response.data.message || "Ha ocurrido un error",
          color: "danger",
          timeout: 3000,
        });
      }
    } catch (error) {
      console.error('Error:', error);
      // Mostrar error de conexión
      addToast({
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor",
        color: "danger",
        timeout: 3000,
      });
    }
  };

  const handleUpdateArticulo = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`http://localhost:3001/articulo/actualizar/${selectedArticulo.id_articulo}`, editArticuloForm);

      if (response.status === 200) {
        addToast({
          title: "Artículo actualizado",
          description: "Los cambios han sido guardados exitosamente",
          color: "success",
          timeout: 3000,
        });
        onArticuloEditClose();
        setEditArticuloForm({ empenio: "", tipo: "", descripcion: "", estado: "empeñado" });
        loadArticulos();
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

  const handleDeleteArticulo = async (id) => {
    if (!confirm('¿Está seguro de eliminar este artículo?')) return;

    try {
      const response = await axios.delete(`http://localhost:3001/articulo/eliminar/${id}`);

      if (response.status === 200) {
        addToast({
          title: "Artículo eliminado",
          description: "El artículo ha sido eliminado del sistema",
          color: "success",
          timeout: 3000,
        });
        loadArticulos();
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

  // CRUD Tipos de Artículo
  const handleCreateTipoArticulo = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:3001/tipoarticulo/registrar', tipoArticuloForm);

      if (response.status === 200) {
        addToast({
          title: "Tipo de artículo creado",
          description: "El tipo de artículo ha sido registrado exitosamente",
          color: "success",
          timeout: 3000,
        });
        onTipoCreateClose();
        setTipoArticuloForm({ nombres: "" });
        loadTiposArticulo();
      } else {
        addToast({
          title: "Error al crear tipo",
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

  const handleUpdateTipoArticulo = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`http://localhost:3001/tipoarticulo/actualizar/${selectedTipoArticulo.id_tipo_articulo}`, editTipoArticuloForm);

      if (response.status === 200) {
        addToast({
          title: "Tipo de artículo actualizado",
          description: "Los cambios han sido guardados exitosamente",
          color: "success",
          timeout: 3000,
        });
        onTipoEditClose();
        setEditTipoArticuloForm({ nombres: "" });
        loadTiposArticulo();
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

  const handleDeleteTipoArticulo = async (id) => {
    if (!confirm('¿Está seguro de eliminar este tipo de artículo?')) return;

    try {
      const response = await axios.delete(`http://localhost:3001/tipoarticulo/eliminar/${id}`);

      if (response.status === 200) {
        addToast({
          title: "Tipo de artículo eliminado",
          description: "El tipo de artículo ha sido eliminado del sistema",
          color: "success",
          timeout: 3000,
        });
        loadTiposArticulo();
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

  // Abrir modales
  const openEditArticuloModal = (articulo) => {
    setSelectedArticulo(articulo);
    setEditArticuloForm({
      empenio: articulo.empenio.toString(),
      tipo: articulo.tipo.toString(),
      descripcion: articulo.descripcion,
      estado: articulo.estado
    });
    onArticuloEditOpen();
  };

  const openViewArticuloModal = (articulo) => {
    setSelectedArticulo(articulo);
    onArticuloViewOpen();
  };

  const openEditTipoModal = (tipo) => {
    setSelectedTipoArticulo(tipo);
    setEditTipoArticuloForm({
      nombres: tipo.nombres
    });
    onTipoEditOpen();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Artículos</h1>
      </div>

      <Tabs aria-label="Opciones de gestión" className="mb-6">
        {/* Pestaña de Artículos */}
        <Tab key="articulos" title="Artículos">
          <div className="space-y-6">
            {/* Barra de búsqueda y botón crear */}
            <div className="flex justify-between items-center">
              <Card className="flex-1 mr-4">
                <CardBody>
                  <form onSubmit={handleSearch} className="flex gap-4">
                    <Input
                      label="Buscar por descripción o tipo"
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
                        loadArticulos();
                      }}
                    >
                      Limpiar
                    </Button>
                  </form>
                </CardBody>
              </Card>
              <Button color="primary" onClick={onArticuloCreateOpen}>
                Nuevo Artículo
              </Button>
            </div>

            {/* Tabla de artículos */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Lista de Artículos</h2>
              </CardHeader>
              <CardBody>
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-2 text-gray-600">Cargando artículos...</p>
                  </div>
                ) : (
                  <Table aria-label="Tabla de artículos">
                    <TableHeader>
                      <TableColumn>ID</TableColumn>
                      <TableColumn>Tipo</TableColumn>
                      <TableColumn>Descripción</TableColumn>
                      <TableColumn>Empeño</TableColumn>
                      <TableColumn>Estado</TableColumn>
                      <TableColumn>Acciones</TableColumn>
                    </TableHeader>
                    <TableBody>
                      {articulos.map((articulo) => (
                        <TableRow key={articulo.id_articulo}>
                          <TableCell>{articulo.id_articulo}</TableCell>
                          <TableCell>{articulo.tipoRel?.nombres || 'N/A'}</TableCell>
                          <TableCell>{articulo.descripcion}</TableCell>
                          <TableCell>{articulo.empenioRel?.descripcion || 'N/A'}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 text-xs rounded ${
                              articulo.estado === 'empeñado' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                            }`}>
                              {articulo.estado}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="light"
                                onClick={() => openViewArticuloModal(articulo)}
                              >
                                Ver
                              </Button>
                              <Button
                                size="sm"
                                color="secondary"
                                onClick={() => openEditArticuloModal(articulo)}
                              >
                                Editar
                              </Button>
                              <Button
                                size="sm"
                                color="danger"
                                onClick={() => handleDeleteArticulo(articulo.id_articulo)}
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
        </Tab>

        {/* Pestaña de Tipos de Artículo */}
        <Tab key="tipos" title="Tipos de Artículo">
          <div className="space-y-6">
            {/* Botón crear tipo */}
            <div className="flex justify-end">
              <Button color="primary" onClick={onTipoCreateOpen}>
                Nuevo Tipo
              </Button>
            </div>

            {/* Tabla de tipos de artículo */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Lista de Tipos de Artículo</h2>
              </CardHeader>
              <CardBody>
                <Table aria-label="Tabla de tipos de artículo">
                  <TableHeader>
                    <TableColumn>ID</TableColumn>
                    <TableColumn>Nombre</TableColumn>
                    <TableColumn>Artículos</TableColumn>
                    <TableColumn>Acciones</TableColumn>
                  </TableHeader>
                  <TableBody>
                    {tiposArticuloList.map((tipo) => (
                      <TableRow key={tipo.id_tipo_articulo}>
                        <TableCell>{tipo.id_tipo_articulo}</TableCell>
                        <TableCell>{tipo.nombres}</TableCell>
                        <TableCell>{tipo._count?.articulos || 0}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              color="secondary"
                              onClick={() => openEditTipoModal(tipo)}
                            >
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              color="danger"
                              onClick={() => handleDeleteTipoArticulo(tipo.id_tipo_articulo)}
                            >
                              Eliminar
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardBody>
            </Card>
          </div>
        </Tab>
      </Tabs>

      {/* Modal Crear Artículo */}
      <Modal isOpen={isArticuloCreateOpen} onClose={onArticuloCreateClose}>
        <ModalContent>
          <form onSubmit={handleCreateArticulo}>
            <ModalHeader>Crear Nuevo Artículo</ModalHeader>
            <ModalBody className="space-y-4">
              <Select
                label="Empeño"
                placeholder="Selecciona un empeño"
                selectedKeys={articuloForm.empenio ? [articuloForm.empenio] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setArticuloForm({...articuloForm, empenio: selectedValue});
                }}
                required
                className="w-full"
              >
                {empenios.map((empenio) => (
                  <SelectItem key={empenio.id_empenio.toString()} textValue={`${empenio.descripcion} - ${empenio.usuarioRel?.nombres}`}>
                    {empenio.descripcion} - {empenio.usuarioRel?.nombres}
                  </SelectItem>
                ))}
              </Select>

              <Select
                label="Tipo de Artículo"
                placeholder="Selecciona tipo"
                selectedKeys={articuloForm.tipo ? [articuloForm.tipo] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setArticuloForm({...articuloForm, tipo: selectedValue});
                }}
                required
                className="w-full"
              >
                {tiposArticulo.map((tipo) => (
                  <SelectItem key={tipo.id_tipo_articulo.toString()} textValue={tipo.nombres}>
                    {tipo.nombres}
                  </SelectItem>
                ))}
              </Select>

              <Input
                label="Descripción"
                name="descripcion"
                value={articuloForm.descripcion}
                onChange={(e) => setArticuloForm({...articuloForm, descripcion: e.target.value})}
                required
                fullWidth
              />

              <Select
                label="Estado"
                selectedKeys={articuloForm.estado ? [articuloForm.estado] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setArticuloForm({...articuloForm, estado: selectedValue});
                }}
                required
                className="w-full"
              >
                <SelectItem key="empeñado">Empeñado</SelectItem>
                <SelectItem key="retirado">Retirado</SelectItem>
              </Select>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onClick={() => {
                onArticuloCreateClose();
                setArticuloForm({ empenio: "", tipo: "", descripcion: "", estado: "empeñado" });
              }}>
                Cancelar
              </Button>
              <Button color="primary" type="submit">
                Crear Artículo
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      {/* Modal Ver Artículo */}
      <Modal isOpen={isArticuloViewOpen} onClose={onArticuloViewClose}>
        <ModalContent>
          <ModalHeader>Detalles del Artículo</ModalHeader>
          <ModalBody>
            {selectedArticulo && (
              <div className="space-y-2">
                <p><strong>ID:</strong> {selectedArticulo.id_articulo}</p>
                <p><strong>Tipo:</strong> {selectedArticulo.tipoRel?.nombres}</p>
                <p><strong>Descripción:</strong> {selectedArticulo.descripcion}</p>
                <p><strong>Empeño:</strong> {selectedArticulo.empenioRel?.descripcion}</p>
                <p><strong>Usuario:</strong> {selectedArticulo.empenioRel?.usuarioRel?.nombres}</p>
                <p><strong>Estado:</strong>
                  <span className={`ml-2 px-2 py-1 text-xs rounded ${
                    selectedArticulo.estado === 'empeñado' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {selectedArticulo.estado}
                  </span>
                </p>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button onClick={onArticuloViewClose}>Cerrar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal Editar Artículo */}
      <Modal isOpen={isArticuloEditOpen} onClose={onArticuloEditClose}>
        <ModalContent>
          <form onSubmit={handleUpdateArticulo}>
            <ModalHeader>Editar Artículo</ModalHeader>
            <ModalBody className="space-y-4">
              <Select
                label="Empeño"
                placeholder="Selecciona un empeño"
                selectedKeys={editArticuloForm.empenio ? [editArticuloForm.empenio] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setEditArticuloForm({...editArticuloForm, empenio: selectedValue});
                }}
                required
                className="w-full"
              >
                {empenios.map((empenio) => (
                  <SelectItem key={empenio.id_empenio.toString()} textValue={`${empenio.descripcion} - ${empenio.usuarioRel?.nombres}`}>
                    {empenio.descripcion} - {empenio.usuarioRel?.nombres}
                  </SelectItem>
                ))}
              </Select>

              <Select
                label="Tipo de Artículo"
                placeholder="Selecciona tipo"
                selectedKeys={editArticuloForm.tipo ? [editArticuloForm.tipo] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setEditArticuloForm({...editArticuloForm, tipo: selectedValue});
                }}
                required
                className="w-full"
              >
                {tiposArticulo.map((tipo) => (
                  <SelectItem key={tipo.id_tipo_articulo.toString()} textValue={tipo.nombres}>
                    {tipo.nombres}
                  </SelectItem>
                ))}
              </Select>

              <Input
                label="Descripción"
                name="descripcion"
                value={editArticuloForm.descripcion}
                onChange={(e) => setEditArticuloForm({...editArticuloForm, descripcion: e.target.value})}
                required
                fullWidth
              />

              <Select
                label="Estado"
                selectedKeys={editArticuloForm.estado ? [editArticuloForm.estado] : []}
                onSelectionChange={(keys) => {
                  const selectedValue = Array.from(keys)[0];
                  setEditArticuloForm({...editArticuloForm, estado: selectedValue});
                }}
                required
                className="w-full"
              >
                <SelectItem key="empeñado">Empeñado</SelectItem>
                <SelectItem key="retirado">Retirado</SelectItem>
              </Select>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onClick={() => {
                onArticuloEditClose();
                setEditArticuloForm({ empenio: "", tipo: "", descripcion: "", estado: "empeñado" });
              }}>
                Cancelar
              </Button>
              <Button color="primary" type="submit">
                Actualizar Artículo
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      {/* Modal Crear Tipo de Artículo */}
      <Modal isOpen={isTipoCreateOpen} onClose={onTipoCreateClose}>
        <ModalContent>
          <form onSubmit={handleCreateTipoArticulo}>
            <ModalHeader>Crear Nuevo Tipo de Artículo</ModalHeader>
            <ModalBody className="space-y-4">
              <Input
                label="Nombre del Tipo"
                name="nombres"
                value={tipoArticuloForm.nombres}
                onChange={(e) => setTipoArticuloForm({...tipoArticuloForm, nombres: e.target.value})}
                required
                fullWidth
              />
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onClick={() => {
                onTipoCreateClose();
                setTipoArticuloForm({ nombres: "" });
              }}>
                Cancelar
              </Button>
              <Button color="primary" type="submit">
                Crear Tipo
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      {/* Modal Editar Tipo de Artículo */}
      <Modal isOpen={isTipoEditOpen} onClose={onTipoEditClose}>
        <ModalContent>
          <form onSubmit={handleUpdateTipoArticulo}>
            <ModalHeader>Editar Tipo de Artículo</ModalHeader>
            <ModalBody className="space-y-4">
              <Input
                label="Nombre del Tipo"
                name="nombres"
                value={editTipoArticuloForm.nombres}
                onChange={(e) => setEditTipoArticuloForm({...editTipoArticuloForm, nombres: e.target.value})}
                required
                fullWidth
              />
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onClick={() => {
                onTipoEditClose();
                setEditTipoArticuloForm({ nombres: "" });
              }}>
                Cancelar
              </Button>
              <Button color="primary" type="submit">
                Actualizar Tipo
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

    </div>
  );
};

export default Articulos;