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

// Rutas protegidas (requieren token)
router.put('/actualizar/:id_usuario', verificarToken, actualizarUsuario);
router.get('/listar', verificarToken, listarUsuarios);
router.get('/buscar/:termino', verificarToken, listarUsuarios); // Búsqueda por parámetro en URL
router.get('/obtener/:id_usuario', verificarToken, obtenerUsuario);
router.delete('/eliminar/:id_usuario', verificarToken, eliminarUsuario);

export default router;