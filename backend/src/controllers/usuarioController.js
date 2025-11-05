import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export const registrarUsuario = async (req, res) => {
    try {
        const { identificacion, nombres, direccion, telefono, password } = req.body;

        // Validar duplicados
        const usuarioExistente = await prisma.usuario.findFirst({
            where: {
                OR: [
                    { identificacion: identificacion }
                ]
            }
        });

        if (usuarioExistente) {
            return res.status(400).json({
                message: 'Ya existe un usuario con esta identificación',
                status: 400
            });
        }

        // Hashear la contraseña
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const usuario = await prisma.usuario.create({
            data: {
                identificacion,
                nombres,
                direccion,
                telefono,
                password: hashedPassword
            }
        });

        if (usuario) {
            // No devolver la contraseña en la respuesta
            const { password: _, ...usuarioSinPassword } = usuario;
            res.status(200).json({ message: 'Se registró el usuario con éxito', status: 200, data: usuarioSinPassword });
        } else {
            res.status(404).json({ message: 'No se registró el usuario', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al realizar el registro: ' + e.message, status: 500 });
        console.log("Error " + e);
    }
};

export const actualizarUsuario = async (req, res) => {
    try {
        const { identificacion, nombres, direccion, telefono } = req.body;
        const id_usuario = parseInt(req.params.id_usuario);

        // Validar duplicados (excluyendo el usuario actual)
        const usuarioExistente = await prisma.usuario.findFirst({
            where: {
                AND: [
                    { identificacion: identificacion },
                    { id_usuario: { not: id_usuario } }
                ]
            }
        });

        if (usuarioExistente) {
            return res.status(400).json({
                message: 'Ya existe otro usuario con esta identificación',
                status: 400
            });
        }

        const usuario = await prisma.usuario.update({
            where: { id_usuario },
            data: {
                identificacion,
                nombres,
                direccion,
                telefono
            }
        });

        if (usuario) {
            res.status(200).json({ message: 'Se actualizó el usuario', status: 200, data: usuario });
        } else {
            res.status(404).json({ message: 'No se actualizó el usuario', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al realizar la actualización ' + e.message, status: 500 });
    }
};

export const listarUsuarios = async (req, res) => {
    try {
        const { termino } = req.params; // Para búsqueda por parámetro en URL

        let where = {};

        if (termino) {
            where = {
                OR: [
                    { nombres: { contains: termino } },
                    { identificacion: { contains: termino } }
                ]
            };
        }

        const usuarios = await prisma.usuario.findMany({
            where,
            orderBy: { id_usuario: 'desc' }
        });
        res.status(200).json({ data: usuarios, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al listar usuarios: ' + e.message, status: 500 });
    }
};

export const obtenerUsuario = async (req, res) => {
    try {
        const id_usuario = parseInt(req.params.id_usuario);
        const usuario = await prisma.usuario.findUnique({
            where: { id_usuario }
        });

        if (usuario) {
            res.status(200).json({ data: usuario, status: 200 });
        } else {
            res.status(404).json({ message: 'Usuario no encontrado', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener usuario: ' + e.message, status: 500 });
    }
};

export const eliminarUsuario = async (req, res) => {
    try {
        const id_usuario = parseInt(req.params.id_usuario);
        const usuario = await prisma.usuario.delete({
            where: { id_usuario }
        });

        if (usuario) {
            res.status(200).json({ message: 'Usuario eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el usuario', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al eliminar usuario: ' + e.message, status: 500 });
    }
};

// Login de usuario con contraseña
export const loginUsuario = async (req, res) => {
    try {
        const { identificacion, password } = req.body;

        // Buscar usuario por identificación
        const usuario = await prisma.usuario.findUnique({
            where: { identificacion }
        });

        if (!usuario) {
            return res.status(401).json({
                message: 'Credenciales inválidas',
                status: 401
            });
        }

        // Verificar contraseña
        const passwordValida = await bcrypt.compare(password, usuario.password);

        if (!passwordValida) {
            return res.status(401).json({
                message: 'Credenciales inválidas',
                status: 401
            });
        }

        // Generar token JWT
        const token = jwt.sign(
            { id_usuario: usuario.id_usuario, identificacion: usuario.identificacion },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(200).json({
            message: 'Login exitoso',
            status: 200,
            data: {
                usuario: {
                    id_usuario: usuario.id_usuario,
                    identificacion: usuario.identacion,
                    nombres: usuario.nombres
                },
                token
            }
        });
    } catch (e) {
        res.status(500).json({ message: 'Error al iniciar sesión: ' + e.message, status: 500 });
    }
};
