import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const verificarToken = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({
                message: 'Acceso denegado. Token no proporcionado.',
                status: 401
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Verificar que el usuario existe
        const usuario = await prisma.usuario.findUnique({
            where: { id_usuario: decoded.id_usuario }
        });

        if (!usuario) {
            return res.status(401).json({
                message: 'Token inválido. Usuario no encontrado.',
                status: 401
            });
        }

        req.usuario = usuario;
        next();
    } catch (error) {
        res.status(401).json({
            message: 'Token inválido.',
            status: 401
        });
    }
};