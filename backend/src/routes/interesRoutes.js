import express from 'express';
import {
    registrarInteres,
    listarIntereses,
    obtenerInteres,
    actualizarInteres,
    eliminarInteres,
    obtenerInteresesPorEmpenio,
    marcarInteresPagado,
    reporteInteresesAcumulados,
    historialInteresesPorCliente,
    historialInteresesPorMes
} from '../controllers/interesController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

// Rutas protegidas (requieren token)
router.post('/registrar', verificarToken, registrarInteres);
router.get('/listar', verificarToken, listarIntereses);
router.get('/obtener/:id_interes', verificarToken, obtenerInteres);
router.put('/actualizar/:id_interes', verificarToken, actualizarInteres);
router.delete('/eliminar/:id_interes', verificarToken, eliminarInteres);

// Rutas específicas
router.get('/empenio/:id_empenio', verificarToken, obtenerInteresesPorEmpenio);
router.put('/marcar-pagado/:id_interes', verificarToken, marcarInteresPagado);

// Nuevas rutas para reportes e historial
router.get('/reporte-acumulado/:id_empenio', verificarToken, reporteInteresesAcumulados);
router.get('/historial/cliente/:id_usuario', verificarToken, historialInteresesPorCliente);
router.get('/historial/mes/:mes/:anio', verificarToken, historialInteresesPorMes);

export default router;