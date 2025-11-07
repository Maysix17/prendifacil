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

// Rutas sin token (temporalmente)
router.post('/registrar', registrarEmpenio);
router.get('/listar', listarEmpenios);
router.get('/buscar/:termino', listarEmpenios);
router.get('/obtener/:id_empenio', obtenerEmpenio);
router.put('/actualizar/:id_empenio', actualizarEmpenio);
router.delete('/eliminar/:id_empenio', eliminarEmpenio);

export default router;