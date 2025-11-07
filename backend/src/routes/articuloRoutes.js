import express from 'express';
import {
    registrarArticulo,
    listarArticulos,
    obtenerArticulo,
    actualizarArticulo,
    eliminarArticulo,
    obtenerArticulosPorEmpenio
} from '../controllers/articuloController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

// Rutas sin token (temporalmente)
router.post('/registrar', registrarArticulo);
router.get('/listar', listarArticulos);
router.get('/buscar/:termino', listarArticulos);
router.get('/obtener/:id_articulo', obtenerArticulo);
router.put('/actualizar/:id_articulo', actualizarArticulo);
router.delete('/eliminar/:id_articulo', eliminarArticulo);

// Ruta específica para obtener artículos de un empeño
router.get('/empenio/:id_empenio', obtenerArticulosPorEmpenio);

export default router;