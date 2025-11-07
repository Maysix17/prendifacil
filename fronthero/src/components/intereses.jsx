import { useState, useEffect } from "react";
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Table, TableHeader, TableBody, TableColumn, TableRow, TableCell } from "@heroui/table";
import { Tabs, Tab } from "@heroui/tabs";
import { Select, SelectItem } from "@heroui/select";
import { Input } from "@heroui/input";
import { addToast } from "@heroui/toast";
import axios from "axios";

const Intereses = () => {
  // Estados para intereses
  const [intereses, setIntereses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [empenios, setEmpenios] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState(null);

  // Estados para reportes
  const [reporteAcumulado, setReporteAcumulado] = useState(null);
  const [historialCliente, setHistorialCliente] = useState([]);
  const [historialMes, setHistorialMes] = useState(null);
  const [selectedMes, setSelectedMes] = useState('');
  const [selectedAnio, setSelectedAnio] = useState(new Date().getFullYear().toString());
  const [loadingReport, setLoadingReport] = useState(false);

  // Cargar datos
  const loadIntereses = async () => {
    try {
      const response = await axios.get('http://localhost:3001/interes/listar');
      if (response.status === 200) {
        setIntereses(response.data.data || []);
      }
      return response;
    } catch (error) {
      console.error('Error cargando intereses:', error);
      throw error;
    }
  };

  const loadEmpenios = async () => {
    try {
      const response = await axios.get('http://localhost:3001/empenio/listar');
      if (response.status === 200) {
        setEmpenios(response.data.data || []);
      }
      return response;
    } catch (error) {
      console.error('Error cargando empeños:', error);
      throw error;
    }
  };

  const loadUsuarios = async () => {
    try {
      const response = await axios.get('http://localhost:3001/usuario/listar');
      if (response.status === 200) {
        setUsuarios(response.data.data || []);
      }
      return response;
    } catch (error) {
      console.error('Error cargando usuarios:', error);
      throw error;
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        await Promise.all([
          loadIntereses(),
          loadEmpenios(),
          loadUsuarios()
        ]);
      } catch (error) {
        console.error('Error cargando datos:', error);
        setError('Error de conexión al cargar datos');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // CRUD Intereses
  const handleMarcarInteresPagado = async (id) => {
    try {
      const response = await axios.put(`http://localhost:3001/interes/marcar-pagado/${id}`);

      if (response.status === 200) {
        addToast({
          title: "Interés pagado",
          description: "El interés ha sido marcado como pagado",
          color: "success",
          timeout: 3000,
        });
        loadIntereses();
      } else {
        addToast({
          title: "Error al marcar pagado",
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

  // Reportes
  const generarReporteAcumulado = async (id_empenio) => {
    if (loadingReport) return;
    setLoadingReport(true);
    try {
      const response = await axios.get(`http://localhost:3001/interes/reporte-acumulado/${id_empenio}`);
      if (response.status === 200) {
        setReporteAcumulado(response.data.data);
      } else {
        addToast({
          title: "Error al generar reporte",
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
    } finally {
      setLoadingReport(false);
    }
  };

  const generarHistorialCliente = async (id_usuario) => {
    if (loadingReport) return;
    setLoadingReport(true);
    try {
      const response = await axios.get(`http://localhost:3001/interes/historial/cliente/${id_usuario}`);
      if (response.status === 200) {
        setHistorialCliente(response.data.data || []);
      } else {
        addToast({
          title: "Error al generar historial",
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
    } finally {
      setLoadingReport(false);
    }
  };

  const generarHistorialMes = async (mes, anio) => {
    if (loadingReport) return;
    setLoadingReport(true);
    try {
      const response = await axios.get(`http://localhost:3001/interes/historial/mes/${mes}/${anio}`);
      if (response.status === 200) {
        setHistorialMes(response.data.data);
      } else {
        addToast({
          title: "Error al generar historial",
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
    } finally {
      setLoadingReport(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Intereses</h1>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          <strong>Error:</strong> {error}
          <button
            onClick={() => setError(null)}
            className="float-right ml-2 text-red-700 hover:text-red-900"
          >
            ×
          </button>
        </div>
      )}

      <Tabs aria-label="Opciones de intereses" className="mb-6">
        <Tab key="lista" title="Lista">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Lista de Intereses</h2>
              </CardHeader>
              <CardBody>
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-2 text-gray-600">Cargando intereses...</p>
                  </div>
                ) : (
                  <Table aria-label="Tabla de intereses">
                    <TableHeader>
                      <TableColumn>ID</TableColumn>
                      <TableColumn>Empeño</TableColumn>
                      <TableColumn>Mes</TableColumn>
                      <TableColumn>Valor</TableColumn>
                      <TableColumn>Fecha</TableColumn>
                      <TableColumn>Estado</TableColumn>
                      <TableColumn>Acciones</TableColumn>
                    </TableHeader>
                    <TableBody>
                      {intereses.map((interes) => (
                        <TableRow key={interes.id_interes}>
                          <TableCell>{interes.id_interes}</TableCell>
                          <TableCell>{interes.empenioRel?.descripcion || 'N/A'}</TableCell>
                          <TableCell>{interes.mes}</TableCell>
                          <TableCell>${interes.valor ? parseFloat(interes.valor).toLocaleString() : '0'}</TableCell>
                          <TableCell>{interes.fecha_empenio ? new Date(interes.fecha_empenio).toLocaleDateString() : 'N/A'}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 text-xs rounded ${
                              interes.estado === 'pagado' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {interes.estado}
                            </span>
                          </TableCell>
                          <TableCell>
                            {interes.estado === 'pendiente' && (
                              <Button
                                size="sm"
                                color="success"
                                onClick={() => handleMarcarInteresPagado(interes.id_interes)}
                              >
                                Marcar Pagado
                              </Button>
                            )}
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
        <Tab key="reportes" title="Reportes">
          <div className="space-y-6">
            {/* Reporte Acumulado */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Reporte de Intereses Acumulados</h2>
              </CardHeader>
              <CardBody>
                <div className="flex gap-4 mb-4">
                  <Select
                    label="Seleccionar Empeño"
                    placeholder="Elige un empeño"
                    isDisabled={loadingReport}
                    onSelectionChange={(keys) => {
                      const selected = Array.from(keys)[0];
                      if (selected) generarReporteAcumulado(selected);
                    }}
                  >
                    {empenios.map((empenio) => (
                      <SelectItem key={empenio.id_empenio.toString()} textValue={`${empenio.descripcion} - ${empenio.usuarioRel?.nombres}`}>
                        {empenio.descripcion} - {empenio.usuarioRel?.nombres}
                      </SelectItem>
                    ))}
                  </Select>
                </div>
                {reporteAcumulado && reporteAcumulado.intereses && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-blue-50 p-4 rounded">
                        <h3 className="font-semibold">Total Acumulado</h3>
                        <p className="text-2xl">${reporteAcumulado.acumulado || '0'}</p>
                      </div>
                      <div className="bg-red-50 p-4 rounded">
                        <h3 className="font-semibold">Pendientes</h3>
                        <p className="text-2xl">${reporteAcumulado.pendientes || '0'}</p>
                      </div>
                      <div className="bg-green-50 p-4 rounded">
                        <h3 className="font-semibold">Pagados</h3>
                        <p className="text-2xl">${reporteAcumulado.pagados || '0'}</p>
                      </div>
                    </div>
                    <Table aria-label="Detalles del reporte">
                      <TableHeader>
                        <TableColumn>Mes</TableColumn>
                        <TableColumn>Valor</TableColumn>
                        <TableColumn>Fecha</TableColumn>
                        <TableColumn>Estado</TableColumn>
                      </TableHeader>
                      <TableBody>
                        {reporteAcumulado.intereses.map((interes) => (
                          <TableRow key={interes.id_interes}>
                            <TableCell>{interes.mes}</TableCell>
                            <TableCell>${interes.valor ? parseFloat(interes.valor).toLocaleString() : '0'}</TableCell>
                            <TableCell>{interes.fecha_empenio ? new Date(interes.fecha_empenio).toLocaleDateString() : 'N/A'}</TableCell>
                            <TableCell>{interes.estado}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Historial por Cliente */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Historial de Intereses por Cliente</h2>
              </CardHeader>
              <CardBody>
                <div className="flex gap-4 mb-4">
                  <Select
                    label="Seleccionar Cliente"
                    placeholder="Elige un cliente"
                    isDisabled={loadingReport}
                    onSelectionChange={(keys) => {
                      const selected = Array.from(keys)[0];
                      if (selected) generarHistorialCliente(selected);
                    }}
                  >
                    {usuarios.map((usuario) => (
                      <SelectItem key={usuario.id_usuario.toString()} textValue={`${usuario.nombres} - ${usuario.identificacion}`}>
                        {usuario.nombres} - {usuario.identificacion}
                      </SelectItem>
                    ))}
                  </Select>
                </div>
                {historialCliente.length > 0 && (
                  <Table aria-label="Historial por cliente">
                    <TableHeader>
                      <TableColumn>ID</TableColumn>
                      <TableColumn>Empeño</TableColumn>
                      <TableColumn>Mes</TableColumn>
                      <TableColumn>Valor</TableColumn>
                      <TableColumn>Fecha</TableColumn>
                      <TableColumn>Estado</TableColumn>
                    </TableHeader>
                    <TableBody>
                      {historialCliente.map((interes) => (
                        <TableRow key={interes.id_interes}>
                          <TableCell>{interes.id_interes}</TableCell>
                          <TableCell>{interes.empenioRel?.descripcion || 'N/A'}</TableCell>
                          <TableCell>{interes.mes}</TableCell>
                          <TableCell>${interes.valor ? parseFloat(interes.valor).toLocaleString() : '0'}</TableCell>
                          <TableCell>{interes.fecha_empenio ? new Date(interes.fecha_empenio).toLocaleDateString() : 'N/A'}</TableCell>
                          <TableCell>{interes.estado}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardBody>
            </Card>

            {/* Historial por Mes */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Historial de Intereses por Mes</h2>
              </CardHeader>
              <CardBody>
                <div className="flex gap-4 mb-4">
                  <Select
                    label="Mes"
                    placeholder="Elige mes"
                    selectedKeys={selectedMes ? [selectedMes] : []}
                    isDisabled={loadingReport}
                    onSelectionChange={(keys) => {
                      const mes = Array.from(keys)[0];
                      setSelectedMes(mes);
                      if (mes && selectedAnio) {
                        generarHistorialMes(mes, selectedAnio);
                      }
                    }}
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <SelectItem key={(i + 1).toString()}>
                        {new Date(0, i).toLocaleString('es', { month: 'long' })}
                      </SelectItem>
                    ))}
                  </Select>
                  <Input
                    label="Año"
                    type="number"
                    value={selectedAnio}
                    isDisabled={loadingReport}
                    onChange={(e) => {
                      setSelectedAnio(e.target.value);
                      if (selectedMes && e.target.value) {
                        generarHistorialMes(selectedMes, e.target.value);
                      }
                    }}
                  />
                </div>
                {historialMes && historialMes.intereses && (
                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded">
                      <h3 className="font-semibold">Total del Mes</h3>
                      <p className="text-2xl">${historialMes.acumulado || '0'}</p>
                    </div>
                    <Table aria-label="Historial por mes">
                      <TableHeader>
                        <TableColumn>ID</TableColumn>
                        <TableColumn>Empeño</TableColumn>
                        <TableColumn>Cliente</TableColumn>
                        <TableColumn>Valor</TableColumn>
                        <TableColumn>Fecha</TableColumn>
                        <TableColumn>Estado</TableColumn>
                      </TableHeader>
                      <TableBody>
                        {historialMes.intereses.map((interes) => (
                          <TableRow key={interes.id_interes}>
                            <TableCell>{interes.id_interes}</TableCell>
                            <TableCell>{interes.empenioRel?.descripcion || 'N/A'}</TableCell>
                            <TableCell>{interes.empenioRel?.usuarioRel?.nombres || 'N/A'}</TableCell>
                            <TableCell>${interes.valor ? parseFloat(interes.valor).toLocaleString() : '0'}</TableCell>
                            <TableCell>{interes.fecha_empenio ? new Date(interes.fecha_empenio).toLocaleDateString() : 'N/A'}</TableCell>
                            <TableCell>{interes.estado}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        </Tab>
      </Tabs>
    </div>
  );
};

export default Intereses;