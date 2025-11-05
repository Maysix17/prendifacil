import express from 'express';
import {
    registrarEmpenio,
    listarEmpenios,
    obtenerEmpenio,
    actualizarEmpenio,
    eliminarEmpenio
} from '../controllers/empenioController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

// Rutas protegidas (requieren token)
router.post('/registrar', verificarToken, registrarEmpenio);
router.get('/listar', verificarToken, listarEmpenios);
router.get('/obtener/:id_empenio', verificarToken, obtenerEmpenio);
router.put('/actualizar/:id_empenio', verificarToken, actualizarEmpenio);
router.delete('/eliminar/:id_empenio', verificarToken, eliminarEmpenio);

export default router;