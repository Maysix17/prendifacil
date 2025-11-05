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

// Rutas protegidas (requieren token)
router.post('/registrar', verificarToken, registrarArticulo);
router.get('/listar', verificarToken, listarArticulos);
router.get('/obtener/:id_articulo', verificarToken, obtenerArticulo);
router.put('/actualizar/:id_articulo', verificarToken, actualizarArticulo);
router.delete('/eliminar/:id_articulo', verificarToken, eliminarArticulo);

// Ruta específica para obtener artículos de un empeño
router.get('/empenio/:id_empenio', verificarToken, obtenerArticulosPorEmpenio);

export default router;