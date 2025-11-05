import { useState, useEffect } from "react";
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Table, TableHeader, TableBody, TableColumn, TableRow, TableCell } from "@heroui/table";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import { Tabs, Tab } from "@heroui/tabs";
import { addToast } from "@heroui/toast";
import { fetchWithAuth } from "../utils/auth";

const Articulos = () => {
  // Estados para artículos
  const [articulos, setArticulos] = useState([]);
  const [empenios, setEmpenios] = useState([]);
  const [tiposArticulo, setTiposArticulo] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedArticulo, setSelectedArticulo] = useState(null);

  // Estados para tipos de artículo
  const [tiposArticuloList, setTiposArticuloList] = useState([]);
  const [selectedTipoArticulo, setSelectedTipoArticulo] = useState(null);

  // Estados para formularios
  const [articuloForm, setArticuloForm] = useState({
    empenio: "",
    tipo: "",
    descripcion: "",
    estado: "empeñado"
  });

  const [tipoArticuloForm, setTipoArticuloForm] = useState({
    nombres: ""
  });

  const [editArticuloForm, setEditArticuloForm] = useState({
    empenio: "",
    tipo: "",
    descripcion: "",
    estado: "empeñado"
  });

  const [editTipoArticuloForm, setEditTipoArticuloForm] = useState({
    nombres: ""
  });

  // Modales
  const { isOpen: isArticuloCreateOpen, onOpen: onArticuloCreateOpen, onClose: onArticuloCreateClose } = useDisclosure();
  const { isOpen: isArticuloEditOpen, onOpen: onArticuloEditOpen, onClose: onArticuloEditClose } = useDisclosure();
  const { isOpen: isArticuloViewOpen, onOpen: onArticuloViewOpen, onClose: onArticuloViewClose } = useDisclosure();
  const { isOpen: isTipoCreateOpen, onOpen: onTipoCreateOpen, onClose: onTipoCreateClose } = useDisclosure();
  const { isOpen: isTipoEditOpen, onOpen: onTipoEditOpen, onClose: onTipoEditClose } = useDisclosure();

  // Cargar datos
  const loadArticulos = async (termino = "") => {
    try {
      setLoading(true);
      const endpoint = termino
        ? `http://localhost:3001/articulo/buscar/${termino}`
        : 'http://localhost:3001/articulo/listar';

      const response = await fetchWithAuth(endpoint);
      const data = await response.json();

      if (response.ok) {
        setArticulos(data.data || []);
      } else {
        console.error('Error al cargar artículos:', data.message);
        setArticulos([]);
      }
    } catch (error) {
      console.error('Error cargando artículos:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEmpenios = async () => {
    try {
      const response = await fetchWithAuth('http://localhost:3001/empenio/listar');
      const data = await response.json();
      if (response.ok) {
        setEmpenios(data.data || []);
      }
    } catch (error) {
      console.error('Error cargando empeños:', error);
    }
  };

  const loadTiposArticulo = async () => {
    try {
      const response = await fetchWithAuth('http://localhost:3001/tipoarticulo/listar');
      const data = await response.json();
      if (response.ok) {
        setTiposArticulo(data.data || []);
        setTiposArticuloList(data.data || []);
      }
    } catch (error) {
      console.error('Error cargando tipos de artículo:', error);
    }
  };

  useEffect(() => {
    loadArticulos();
    loadEmpenios();
    loadTiposArticulo();
  }, []);

  // Buscar artículos
  const handleSearch = (e) => {
    e.preventDefault();
    loadArticulos(searchTerm);
  };

  // CRUD Artículos
  const handleCreateArticulo = async (e) => {
    e.preventDefault();
    try {
      const response = await fetchWithAuth('http://localhost:3001/articulo/registrar', {
        method: 'POST',
        body: JSON.stringify(articuloForm)
      });

      const data = await response.json();

      if (response.ok) {
        addToast({
          title: "Artículo creado",
          description: "El artículo ha sido registrado exitosamente",
          color: "success",
          timeout: 3000,
        });
        onArticuloCreateClose();
        setArticuloForm({ empenio: "", tipo: "", descripcion: "", estado: "empeñado" });
        loadArticulos();
      } else {
        addToast({
          title: "Error al crear artículo",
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

  const handleUpdateArticulo = async (e) => {
    e.preventDefault();
    try {
      const response = await fetchWithAuth(`http://localhost:3001/articulo/actualizar/${selectedArticulo.id_articulo}`, {
        method: 'PUT',
        body: JSON.stringify(editArticuloForm)
      });

      const data = await response.json();

      if (response.ok) {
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

  const handleDeleteArticulo = async (id) => {
    if (!confirm('¿Está seguro de eliminar este artículo?')) return;

    try {
      const response = await fetchWithAuth(`http://localhost:3001/articulo/eliminar/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (response.ok) {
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

  // CRUD Tipos de Artículo
  const handleCreateTipoArticulo = async (e) => {
    e.preventDefault();
    try {
      const response = await fetchWithAuth('http://localhost:3001/tipoarticulo/registrar', {
        method: 'POST',
        body: JSON.stringify(tipoArticuloForm)
      });

      const data = await response.json();

      if (response.ok) {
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

  const handleUpdateTipoArticulo = async (e) => {
    e.preventDefault();
    try {
      const response = await fetchWithAuth(`http://localhost:3001/tipoarticulo/actualizar/${selectedTipoArticulo.id_tipo_articulo}`, {
        method: 'PUT',
        body: JSON.stringify(editTipoArticuloForm)
      });

      const data = await response.json();

      if (response.ok) {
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

  const handleDeleteTipoArticulo = async (id) => {
    if (!confirm('¿Está seguro de eliminar este tipo de artículo?')) return;

    try {
      const response = await fetchWithAuth(`http://localhost:3001/tipoarticulo/eliminar/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (response.ok) {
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
              >
                {empenios.map((empenio) => (
                  <SelectItem key={empenio.id_empenio.toString()}>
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
              >
                {tiposArticulo.map((tipo) => (
                  <SelectItem key={tipo.id_tipo_articulo.toString()}>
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
              >
                {empenios.map((empenio) => (
                  <SelectItem key={empenio.id_empenio.toString()}>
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
              >
                {tiposArticulo.map((tipo) => (
                  <SelectItem key={tipo.id_tipo_articulo.toString()}>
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