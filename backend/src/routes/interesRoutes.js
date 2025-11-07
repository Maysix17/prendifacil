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

// Rutas sin token (temporalmente)
router.post('/registrar', registrarInteres);
router.get('/listar', listarIntereses);
router.get('/buscar/:termino', listarIntereses);
router.get('/obtener/:id_interes', obtenerInteres);
router.put('/actualizar/:id_interes', actualizarInteres);
router.delete('/eliminar/:id_interes', eliminarInteres);

// Rutas específicas
router.get('/empenio/:id_empenio', obtenerInteresesPorEmpenio);
router.put('/marcar-pagado/:id_interes', marcarInteresPagado);

// Nuevas rutas para reportes e historial
router.get('/reporte-acumulado/:id_empenio', reporteInteresesAcumulados);
router.get('/historial/cliente/:id_usuario', historialInteresesPorCliente);
router.get('/historial/mes/:mes/:anio', historialInteresesPorMes);

export default router;