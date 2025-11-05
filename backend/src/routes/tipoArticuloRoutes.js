import express from 'express';
import {
    registrarTipoArticulo,
    listarTiposArticulo,
    obtenerTipoArticulo,
    actualizarTipoArticulo,
    eliminarTipoArticulo,
    buscarTipoArticulo
} from '../controllers/tipoArticuloController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

// Rutas protegidas (requieren token)
router.post('/registrar', verificarToken, registrarTipoArticulo);
router.get('/listar', verificarToken, listarTiposArticulo);
router.get('/obtener/:id_tipo_articulo', verificarToken, obtenerTipoArticulo);
router.put('/actualizar/:id_tipo_articulo', verificarToken, actualizarTipoArticulo);
router.delete('/eliminar/:id_tipo_articulo', verificarToken, eliminarTipoArticulo);

// Ruta de búsqueda
router.get('/buscar/:termino', verificarToken, buscarTipoArticulo);

export default router;