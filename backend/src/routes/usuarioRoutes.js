import express from 'express';
import {
    registrarUsuario,
    actualizarUsuario,
    listarUsuarios,
    obtenerUsuario,
    eliminarUsuario,
    loginUsuario
} from '../controllers/usuarioController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

// Rutas públicas
router.post('/login', loginUsuario);
router.post('/registrar', registrarUsuario);

// Rutas sin token (temporalmente)
router.put('/actualizar/:id_usuario', actualizarUsuario);
router.get('/listar', listarUsuarios);
router.get('/buscar/:termino', listarUsuarios);
router.get('/obtener/:id_usuario', obtenerUsuario);
router.delete('/eliminar/:id_usuario', eliminarUsuario);

export default router;