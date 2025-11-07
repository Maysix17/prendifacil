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

// Rutas sin token (temporalmente)
router.post('/registrar', registrarTipoArticulo);
router.get('/listar', listarTiposArticulo);
router.get('/obtener/:id_tipo_articulo', obtenerTipoArticulo);
router.put('/actualizar/:id_tipo_articulo', actualizarTipoArticulo);
router.delete('/eliminar/:id_tipo_articulo', eliminarTipoArticulo);

// Ruta de búsqueda
router.get('/buscar/:termino', buscarTipoArticulo);

export default router;