/**
 * COMPONENTE REPORTES
 *
 * Módulo de reportes y estadísticas del sistema de prendería.
 * Proporciona 4 tipos de reportes con gráficas interactivas y exportación.
 *
 * Reportes disponibles:
 * 1. Préstamos Activos: Total de préstamos activos y valor acumulado
 * 2. Ingresos por Intereses: Gráfico de barras mensual con filtro por mes/año
 * 3. Empeños por Tipo de Artículo: Gráfico circular de distribución
 * 4. Historial de Usuario: Reporte detallado por cliente con exportación
 *
 * Funcionalidades:
 * - Gráficas interactivas con Recharts (BarChart, PieChart)
 * - Filtros por fecha y usuario
 * - Exportación a PDF y Excel
 * - Cálculos automáticos de totales
 */

import { useState, useEffect } from "react";
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Table, TableHeader, TableBody, TableColumn, TableRow, TableCell } from "@heroui/table";
import { Select, SelectItem } from "@heroui/select";
import { Input } from "@heroui/input";
import { addToast } from "@heroui/toast";
import axios from "axios";
import jsPDF from 'jspdf';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';

const Reportes = () => {
  // Estados para reportes
  const [reportePrestamosActivos, setReportePrestamosActivos] = useState(null);
  const [reporteIngresos, setReporteIngresos] = useState(null);
  const [reporteTiposArticulo, setReporteTiposArticulo] = useState(null);
  const [reporteUsuario, setReporteUsuario] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [selectedUsuario, setSelectedUsuario] = useState('');
  const [selectedAnio, setSelectedAnio] = useState(new Date().getFullYear().toString());
  const [selectedMes, setSelectedMes] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Carga la lista de usuarios para el selector del Reporte 4
   * Se utiliza para filtrar el historial de empeños por usuario
   */
  const loadUsuarios = async () => {
    try {
      const response = await axios.get('http://localhost:3001/usuario/listar');
      if (response.status === 200) {
        setUsuarios(response.data.data || []);
      }
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    }
  };

  useEffect(() => {
    loadUsuarios();
  }, []);

  /**
   * Reporte 1: Préstamos Activos
   *
   * Genera un reporte con todos los préstamos activos en el sistema,
   * mostrando el total de préstamos y el valor acumulado.
   * Incluye tabla con detalles de cada préstamo.
   */
  const generarReportePrestamosActivos = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3001/prestamo/reportes/prestamos-activos');
      if (response.status === 200) {
        setReportePrestamosActivos(response.data.data);
      } else {
        addToast({
          title: "Error",
          description: response.data.message || "Error al generar reporte",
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
      setLoading(false);
    }
  };

  /**
   * Reporte 2: Ingresos por Intereses
   *
   * Genera un reporte de ingresos por intereses filtrado por mes y año.
   * Muestra un gráfico de barras con ingresos diarios del mes seleccionado
   * y el total mensual acumulado.
   */
  const generarReporteIngresos = async () => {
    if (!selectedMes) {
      addToast({
        title: "Seleccione un mes",
        description: "Debe seleccionar un mes para generar el reporte",
        color: "warning",
        timeout: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:3001/prestamo/reportes/ingresos-intereses/${selectedAnio}/${selectedMes}`);
      if (response.status === 200) {
        setReporteIngresos(response.data.data);
      } else {
        addToast({
          title: "Error",
          description: response.data.message || "Error al generar reporte",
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
      setLoading(false);
    }
  };

  /**
   * Reporte 3: Empeños por Tipo de Artículo
   *
   * Genera un reporte con la distribución de empeños por tipo de artículo.
   * Muestra un gráfico circular (pie chart) con porcentajes y una lista
   * detallada de cada tipo con su cantidad.
   */
  const generarReporteTiposArticulo = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3001/prestamo/reportes/empenios-por-tipo');
      if (response.status === 200) {
        setReporteTiposArticulo(response.data.data);
      } else {
        addToast({
          title: "Error",
          description: response.data.message || "Error al generar reporte",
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
      setLoading(false);
    }
  };

  /**
   * Reporte 4: Historial de Usuario
   *
   * Genera un reporte detallado del historial de empeños de un usuario específico.
   * Incluye todos los empeños, préstamos asociados y permite exportación
   * a PDF y Excel con formato profesional.
   */
  const generarReporteUsuario = async () => {
    if (!selectedUsuario) {
      addToast({
        title: "Seleccione un usuario",
        description: "Debe seleccionar un usuario para generar el reporte",
        color: "warning",
        timeout: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:3001/prestamo/reportes/historial-usuario/${selectedUsuario}`);
      if (response.status === 200) {
        setReporteUsuario(response.data.data);
      } else {
        addToast({
          title: "Error",
          description: response.data.message || "Error al generar reporte",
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
      setLoading(false);
    }
  };

  /**
   * Función para exportar datos a PDF usando jsPDF
   *
   * Genera un documento PDF con tabla formateada que incluye:
   * - Título del reporte
   * - Fecha de generación
   * - Tabla con datos ordenados
   * - Formato profesional con colores
   *
   * @param {string} titulo - Título del reporte
   * @param {Array} datos - Array de arrays con los datos
   * @param {Array} columnas - Array con los nombres de las columnas
   */
  const exportarPDF = (titulo, datos, columnas) => {
    const doc = new jsPDF();

    // Título
    doc.setFontSize(18);
    doc.text(titulo, 14, 22);

    // Fecha de generación
    doc.setFontSize(11);
    doc.text(`Generado el: ${new Date().toLocaleDateString()}`, 14, 32);

    // Crear tabla manualmente
    let y = 40;
    const pageHeight = doc.internal.pageSize.height;
    const lineHeight = 8;

    // Encabezados
    doc.setFontSize(10);
    doc.setFillColor(41, 128, 185);
    doc.rect(14, y, 180, lineHeight, 'F');
    doc.setTextColor(255);
    columnas.forEach((col, index) => {
      doc.text(col, 16 + (index * 45), y + 6);
    });
    y += lineHeight;

    // Datos
    doc.setTextColor(0);
    doc.setFontSize(8);
    datos.forEach(row => {
      if (y + lineHeight > pageHeight - 20) {
        doc.addPage();
        y = 20;
      }
      row.forEach((cell, index) => {
        doc.text(cell.toString(), 16 + (index * 45), y + 6);
      });
      y += lineHeight;
    });

    // Guardar PDF
    doc.save(`${titulo.toLowerCase().replace(/\s+/g, '_')}.pdf`);
  };

  /**
   * Función para exportar datos a Excel (formato CSV)
   *
   * Convierte los datos en formato CSV con las siguientes características:
   * - Ordenamiento automático por ID
   * - Manejo de caracteres especiales (ñ, á, é, etc.)
   * - Separador de punto y coma para compatibilidad
   * - Creación de archivo Blob para descarga directa
   *
   * @param {string} titulo - Nombre del archivo a descargar
   * @param {Array} datos - Array de arrays con los datos a exportar
   * @param {Array} columnas - Array con los nombres de las columnas
   */
  const exportarExcel = (titulo, datos, columnas) => {
    // Crear contenido CSV puro
    let csvContent = "\uFEFF"; // BOM para caracteres especiales

    // Encabezados
    csvContent += columnas.join(",") + "\r\n";

    // Datos ordenados por ID (si existe)
    const datosOrdenados = [...datos].sort((a, b) => {
      // Si el primer elemento es numérico (ID), ordenar por él
      const idA = parseInt(a[0]);
      const idB = parseInt(b[0]);
      if (!isNaN(idA) && !isNaN(idB)) {
        return idA - idB;
      }
      // Si no, ordenar alfabéticamente por el primer elemento
      return a[0].toString().localeCompare(b[0].toString());
    });

    datosOrdenados.forEach(row => {
      // Escapar comillas y comas en los datos
      const escapedRow = row.map(cell => {
        const cellStr = cell.toString();
        if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
          return `"${cellStr.replace(/"/g, '""')}"`;
        }
        return cellStr;
      });
      csvContent += escapedRow.join(",") + "\r\n";
    });

    // Crear blob y descargar
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${titulo.toLowerCase().replace(/\s+/g, '_')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Reportes y Estadísticas</h1>
      </div>

      {loading && (
        <div className="mb-4 p-4 bg-blue-100 border border-blue-400 text-blue-700 rounded">
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
            Generando reporte...
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Reporte 1: Préstamos Activos */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Préstamos Activos</h2>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600 mb-4">Total de préstamos activos y su valor acumulado</p>
            <Button
              color="primary"
              onClick={generarReportePrestamosActivos}
              isDisabled={loading}
              className="w-full"
            >
              Generar Reporte
            </Button>

            {reportePrestamosActivos && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50 p-4 rounded">
                    <h3 className="font-semibold">Total Préstamos</h3>
                    <p className="text-2xl">{reportePrestamosActivos.totalPrestamos}</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded">
                    <h3 className="font-semibold">Valor Total</h3>
                    <p className="text-2xl">${reportePrestamosActivos.valorTotal}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    color="secondary"
                    onClick={() => {
                      const datos = reportePrestamosActivos.prestamos.map(p => [
                        p.id_prestamo,
                        p.empenioRel?.descripcion || 'N/A',
                        p.empenioRel?.usuarioRel?.nombres || 'N/A',
                        `$${parseFloat(p.valor).toLocaleString()}`,
                        new Date(p.fecha_prestamo).toLocaleDateString()
                      ]);
                      exportarPDF('Prestamos Activos', datos, ['ID', 'Empeño', 'Usuario', 'Valor', 'Fecha']);
                    }}
                  >
                    Exportar PDF
                  </Button>
                  <Button
                    size="sm"
                    color="success"
                    onClick={() => {
                      const datos = reportePrestamosActivos.prestamos.map(p => [
                        p.id_prestamo,
                        p.empenioRel?.descripcion || 'N/A',
                        p.empenioRel?.usuarioRel?.nombres || 'N/A',
                        parseFloat(p.valor),
                        new Date(p.fecha_prestamo).toLocaleDateString()
                      ]);
                      exportarExcel('Prestamos Activos', datos, ['ID', 'Empeño', 'Usuario', 'Valor', 'Fecha']);
                    }}
                  >
                    Exportar Excel
                  </Button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Reporte 2: Ingresos por Intereses */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Ingresos por Intereses</h2>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600 mb-4">Ingresos mensuales por intereses</p>
            <div className="flex gap-4 mb-4">
              <Select
                label="Mes"
                placeholder="Selecciona mes"
                selectedKeys={selectedMes ? [selectedMes] : []}
                onSelectionChange={(keys) => {
                  const selected = Array.from(keys)[0];
                  setSelectedMes(selected);
                }}
                className="flex-1"
              >
                {[
                  { value: '1', label: 'Enero' },
                  { value: '2', label: 'Febrero' },
                  { value: '3', label: 'Marzo' },
                  { value: '4', label: 'Abril' },
                  { value: '5', label: 'Mayo' },
                  { value: '6', label: 'Junio' },
                  { value: '7', label: 'Julio' },
                  { value: '8', label: 'Agosto' },
                  { value: '9', label: 'Septiembre' },
                  { value: '10', label: 'Octubre' },
                  { value: '11', label: 'Noviembre' },
                  { value: '12', label: 'Diciembre' }
                ].map((mes) => (
                  <SelectItem key={mes.value} textValue={mes.label}>
                    {mes.label}
                  </SelectItem>
                ))}
              </Select>
              <Input
                label="Año"
                type="number"
                value={selectedAnio}
                onChange={(e) => setSelectedAnio(e.target.value)}
                className="flex-1"
              />
            </div>
            <Button
              color="primary"
              onClick={generarReporteIngresos}
              isDisabled={loading || !selectedMes}
              className="w-full"
            >
              Generar Reporte
            </Button>

            {reporteIngresos && (
              <div className="mt-4 space-y-4">
                <div className="bg-green-50 p-4 rounded">
                  <h3 className="font-semibold">Total del Mes</h3>
                  <p className="text-2xl">${reporteIngresos.totalMensual}</p>
                </div>

                {/* Gráfico de barras con Recharts */}
                <div className="space-y-4">
                  <h4 className="font-semibold">Ingresos por Día</h4>
                  <div className="w-full h-64">
                    <BarChart
                      width={500}
                      height={250}
                      data={reporteIngresos.ingresosPorDia.map(item => ({
                        dia: `Día ${item.dia}`,
                        ingresos: parseFloat(item.ingresos)
                      }))}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="dia" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`$${value.toFixed(2)}`, 'Ingresos']} />
                      <Legend />
                      <Bar dataKey="ingresos" fill="#3b82f6" name="Ingresos" />
                    </BarChart>
                  </div>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Reporte 3: Empeños por Tipo de Artículo */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Empeños por Tipo de Artículo</h2>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600 mb-4">Distribución de empeños por tipo de artículo</p>
            <Button
              color="primary"
              onClick={generarReporteTiposArticulo}
              isDisabled={loading}
              className="w-full"
            >
              Generar Reporte
            </Button>

            {reporteTiposArticulo && (
              <div className="mt-4 space-y-4">
                <div className="bg-blue-50 p-4 rounded">
                  <h3 className="font-semibold">Total de Artículos</h3>
                  <p className="text-2xl">{reporteTiposArticulo.totalArticulos}</p>
                </div>

                {/* Gráfico circular con Recharts */}
                <div className="space-y-4">
                  <h4 className="font-semibold">Distribución por Tipo</h4>
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="w-full md:w-1/2 h-64">
                      <PieChart width={300} height={250}>
                        <Pie
                          data={reporteTiposArticulo.tipos.map((tipo, index) => ({
                            name: tipo.tipo,
                            value: tipo.cantidad,
                            percentage: ((tipo.cantidad / reporteTiposArticulo.totalArticulos) * 100).toFixed(1)
                          }))}
                          cx={150}
                          cy={125}
                          labelLine={false}
                          label={({ name, percentage }) => `${name}: ${percentage}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {reporteTiposArticulo.tipos.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#ef4444', '#3b82f6', '#10b981', '#eab308', '#8b5cf6', '#ec4899'][index % 6]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </div>
                    <div className="w-full md:w-1/2 space-y-2">
                      {reporteTiposArticulo.tipos.map((tipo, index) => {
                        const colors = ['#ef4444', '#3b82f6', '#10b981', '#eab308', '#8b5cf6', '#ec4899'];
                        const percentage = (tipo.cantidad / reporteTiposArticulo.totalArticulos) * 100;
                        return (
                          <div key={tipo.tipo} className="flex items-center gap-4">
                            <div className="w-4 h-4 rounded" style={{ backgroundColor: colors[index % colors.length] }}></div>
                            <span className="flex-1 text-sm">{tipo.tipo}</span>
                            <span className="text-sm font-medium">{tipo.cantidad} ({percentage.toFixed(1)}%)</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Reporte 4: Historial de Usuario */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Historial de Usuario</h2>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600 mb-4">Historial completo de empeños por usuario</p>
            <div className="flex gap-4 mb-4">
              <Select
                label="Seleccionar Usuario"
                placeholder="Elige un usuario"
                selectedKeys={selectedUsuario ? [selectedUsuario] : []}
                onSelectionChange={(keys) => {
                  const selected = Array.from(keys)[0];
                  setSelectedUsuario(selected);
                }}
                className="flex-1"
              >
                {usuarios.map((usuario) => (
                  <SelectItem key={usuario.id_usuario.toString()} textValue={`${usuario.nombres} - ${usuario.identificacion}`}>
                    {usuario.nombres} - {usuario.identificacion}
                  </SelectItem>
                ))}
              </Select>
            </div>
            <Button
              color="primary"
              onClick={generarReporteUsuario}
              isDisabled={loading || !selectedUsuario}
              className="w-full"
            >
              Generar Reporte
            </Button>

            {reporteUsuario && (
              <div className="mt-4 space-y-4">
                <div className="bg-purple-50 p-4 rounded">
                  <h3 className="font-semibold">Usuario</h3>
                  <p className="text-lg">{reporteUsuario.usuario.nombres}</p>
                  <p className="text-sm text-gray-600">ID: {reporteUsuario.usuario.identificacion}</p>
                </div>

                <div className="bg-orange-50 p-4 rounded">
                  <h3 className="font-semibold">Total de Empeños</h3>
                  <p className="text-2xl">{reporteUsuario.totalEmpenios}</p>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    color="secondary"
                    onClick={() => {
                      const datos = reporteUsuario.historial
                        .sort((a, b) => b.id_empenio - a.id_empenio) // Ordenar por ID descendente (más recientes primero)
                        .map(h => [
                          h.id_empenio,
                          h.descripcion,
                          `${h.interes}%`,
                          h.meses,
                          h.articulos,
                          h.prestamo ? `$${parseFloat(h.prestamo.valor).toLocaleString()}` : 'Sin préstamo',
                          h.prestamo?.estado || 'N/A'
                        ]);
                      exportarPDF(`Historial ${reporteUsuario.usuario.nombres}`, datos,
                        ['ID Empeño', 'Descripción', 'Interés', 'Meses', 'Artículos', 'Valor Préstamo', 'Estado']);
                    }}
                  >
                    Exportar PDF
                  </Button>
                  <Button
                    size="sm"
                    color="success"
                    onClick={() => {
                      const datos = reporteUsuario.historial.map(h => [
                        h.id_empenio,
                        h.descripcion,
                        `${h.interes}%`,
                        h.meses,
                        h.articulos,
                        h.prestamo ? `$${parseFloat(h.prestamo.valor).toLocaleString()}` : 'Sin préstamo',
                        h.prestamo?.estado || 'N/A'
                      ]);
                      exportarExcel(`Historial ${reporteUsuario.usuario.nombres}`, datos,
                        ['ID_Empeño', 'Descripción', 'Interés', 'Meses', 'Artículos', 'Valor_Préstamo', 'Estado']);
                    }}
                  >
                    Exportar Excel
                  </Button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default Reportes;