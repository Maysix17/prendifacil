import express from 'express';
import {
    registrarPrestamo,
    listarPrestamos,
    obtenerPrestamo,
    actualizarPrestamo,
    eliminarPrestamo,
    obtenerPrestamosPorEmpenio,
    marcarPrestamoLiquidado,
    reportePrestamosActivos,
    reporteIngresosIntereses,
    reporteEmpeniosPorTipoArticulo,
    reporteHistorialUsuario
} from '../controllers/prestamoController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

// Rutas sin token (temporalmente)
router.post('/registrar', registrarPrestamo);
router.get('/listar', listarPrestamos);
router.get('/obtener/:id_prestamo', obtenerPrestamo);
router.put('/actualizar/:id_prestamo', actualizarPrestamo);
router.delete('/eliminar/:id_prestamo', eliminarPrestamo);

// Rutas específicas
router.get('/empenio/:id_empenio', obtenerPrestamosPorEmpenio);
router.put('/marcar-liquidado/:id_prestamo', marcarPrestamoLiquidado);

// Rutas de reportes
router.get('/reportes/prestamos-activos', reportePrestamosActivos); // Temporalmente sin token
router.get('/reportes/ingresos-intereses/:anio/:mes', reporteIngresosIntereses); // Temporalmente sin token
router.get('/reportes/empenios-por-tipo', reporteEmpeniosPorTipoArticulo); // Temporalmente sin token
router.get('/reportes/historial-usuario/:id_usuario', reporteHistorialUsuario); // Temporalmente sin token

export default router;