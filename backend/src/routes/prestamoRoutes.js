import express from 'express';
import {
    registrarPrestamo,
    listarPrestamos,
    obtenerPrestamo,
    actualizarPrestamo,
    eliminarPrestamo,
    obtenerPrestamosPorEmpenio,
    marcarPrestamoLiquidado
} from '../controllers/prestamoController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

// Rutas protegidas (requieren token)
router.post('/registrar', verificarToken, registrarPrestamo);
router.get('/listar', verificarToken, listarPrestamos);
router.get('/obtener/:id_prestamo', verificarToken, obtenerPrestamo);
router.put('/actualizar/:id_prestamo', verificarToken, actualizarPrestamo);
router.delete('/eliminar/:id_prestamo', verificarToken, eliminarPrestamo);

// Rutas específicas
router.get('/empenio/:id_empenio', verificarToken, obtenerPrestamosPorEmpenio);
router.put('/marcar-liquidado/:id_prestamo', verificarToken, marcarPrestamoLiquidado);

export default router;