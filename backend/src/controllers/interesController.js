import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const registrarInteres = async (req, res) => {
    try {
        const { empenio, mes, valor, fecha_empenio, estado } = req.body;

        // Validar que se proporcionó el empenio
        if (!empenio) {
            return res.status(400).json({
                message: 'El campo empenio es obligatorio',
                status: 400
            });
        }

        // Verificar que el empeño existe
        const empenioExiste = await prisma.empenio.findUnique({
            where: { id_empenio: parseInt(empenio) }
        });

        if (!empenioExiste) {
            return res.status(404).json({
                message: 'Empeño no encontrado',
                status: 404
            });
        }

        const interes = await prisma.interes.create({
            data: {
                empenio: parseInt(empenio),
                mes: parseInt(mes),
                valor: parseFloat(valor),
                fecha_empenio: fecha_empenio ? new Date(fecha_empenio) : new Date(),
                estado: estado || 'pendiente'
            },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                }
            }
        });

        if (interes) {
            res.status(200).json({
                message: 'Interés registrado con éxito',
                status: 200,
                data: interes
            });
        } else {
            res.status(404).json({ message: 'No se registró el interés', status: 404 });
        }
    } catch (e) {
        res.status(500).json({
            message: 'Error al registrar interés: ' + e.message,
            status: 500
        });
    }
};

export const listarIntereses = async (req, res) => {
    try {
        const intereses = await prisma.interes.findMany({
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                }
            },
            orderBy: [
                { fecha_empenio: 'desc' },
                { mes: 'asc' }
            ]
        });
        res.status(200).json({ data: intereses, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al listar intereses: ' + e.message, status: 500 });
    }
};

export const obtenerInteres = async (req, res) => {
    try {
        const id_interes = parseInt(req.params.id_interes);
        const interes = await prisma.interes.findUnique({
            where: { id_interes },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                }
            }
        });

        if (interes) {
            res.status(200).json({ data: interes, status: 200 });
        } else {
            res.status(404).json({ message: 'Interés no encontrado', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener interés: ' + e.message, status: 500 });
    }
};

export const actualizarInteres = async (req, res) => {
    try {
        const { empenio, mes, valor, fecha_empenio, estado } = req.body;
        const id_interes = parseInt(req.params.id_interes);

        // Validar relación si se proporciona
        if (empenio) {
            const empenioExiste = await prisma.empenio.findUnique({
                where: { id_empenio: parseInt(empenio) }
            });
            if (!empenioExiste) {
                return res.status(404).json({
                    message: 'Empeño no encontrado',
                    status: 404
                });
            }
        }

        const interes = await prisma.interes.update({
            where: { id_interes },
            data: {
                empenio: empenio ? parseInt(empenio) : undefined,
                mes: mes ? parseInt(mes) : undefined,
                valor: valor ? parseFloat(valor) : undefined,
                fecha_empenio: fecha_empenio ? new Date(fecha_empenio) : undefined,
                estado
            },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                }
            }
        });

        if (interes) {
            res.status(200).json({ message: 'Interés actualizado', status: 200, data: interes });
        } else {
            res.status(404).json({ message: 'No se actualizó el interés', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al actualizar interés: ' + e.message, status: 500 });
    }
};

export const eliminarInteres = async (req, res) => {
    try {
        const id_interes = parseInt(req.params.id_interes);
        const interes = await prisma.interes.delete({
            where: { id_interes }
        });

        if (interes) {
            res.status(200).json({ message: 'Interés eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el interés', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al eliminar interés: ' + e.message, status: 500 });
    }
};

// Obtener intereses por empeño
export const obtenerInteresesPorEmpenio = async (req, res) => {
    try {
        const id_empenio = parseInt(req.params.id_empenio);

        // Verificar que el empeño existe
        const empenioExiste = await prisma.empenio.findUnique({
            where: { id_empenio }
        });

        if (!empenioExiste) {
            return res.status(404).json({
                message: 'Empeño no encontrado',
                status: 404
            });
        }

        const intereses = await prisma.interes.findMany({
            where: { empenio: id_empenio },
            orderBy: { mes: 'asc' }
        });

        res.status(200).json({ data: intereses, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener intereses del empeño: ' + e.message, status: 500 });
    }
};

// Marcar interés como pagado
export const marcarInteresPagado = async (req, res) => {
    try {
        const id_interes = parseInt(req.params.id_interes);

        const interes = await prisma.interes.update({
            where: { id_interes },
            data: { estado: 'pagado' },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                }
            }
        });

        if (interes) {
            res.status(200).json({
                message: 'Interés marcado como pagado',
                status: 200,
                data: interes
            });
        } else {
            res.status(404).json({ message: 'Interés no encontrado', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al marcar interés como pagado: ' + e.message, status: 500 });
    }
};

// Generar reporte de intereses acumulados por empeño
export const reporteInteresesAcumulados = async (req, res) => {
    try {
        const id_empenio = parseInt(req.params.id_empenio);

        // Verificar que el empeño existe
        const empenioExiste = await prisma.empenio.findUnique({
            where: { id_empenio }
        });

        if (!empenioExiste) {
            return res.status(404).json({
                message: 'Empeño no encontrado',
                status: 404
            });
        }

        const intereses = await prisma.interes.findMany({
            where: { empenio: id_empenio },
            orderBy: { mes: 'asc' }
        });

        const acumulado = intereses.reduce((total, interes) => total + parseFloat(interes.valor), 0);
        const pendientes = intereses.filter(i => i.estado === 'pendiente').reduce((total, interes) => total + parseFloat(interes.valor), 0);
        const pagados = intereses.filter(i => i.estado === 'pagado').reduce((total, interes) => total + parseFloat(interes.valor), 0);

        res.status(200).json({
            data: {
                empenio: id_empenio,
                intereses,
                acumulado: acumulado.toFixed(2),
                pendientes: pendientes.toFixed(2),
                pagados: pagados.toFixed(2)
            },
            status: 200
        });
    } catch (e) {
        res.status(500).json({ message: 'Error al generar reporte de intereses acumulados: ' + e.message, status: 500 });
    }
};

// Historial de intereses por cliente (usuario)
export const historialInteresesPorCliente = async (req, res) => {
    try {
        const id_usuario = parseInt(req.params.id_usuario);

        // Verificar que el usuario existe
        const usuarioExiste = await prisma.usuario.findUnique({
            where: { id_usuario }
        });

        if (!usuarioExiste) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
                status: 404
            });
        }

        const intereses = await prisma.interes.findMany({
            where: {
                empenioRel: {
                    usuario: id_usuario
                }
            },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                }
            },
            orderBy: [
                { fecha_empenio: 'desc' },
                { mes: 'asc' }
            ]
        });

        res.status(200).json({ data: intereses, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener historial de intereses por cliente: ' + e.message, status: 500 });
    }
};

// Historial de intereses por mes (todos los empeños en un mes específico)
export const historialInteresesPorMes = async (req, res) => {
    try {
        const { mes, anio } = req.params;
        const mesInt = parseInt(mes);
        const anioInt = parseInt(anio);

        if (mesInt < 1 || mesInt > 12) {
            return res.status(400).json({
                message: 'Mes inválido (1-12)',
                status: 400
            });
        }

        const intereses = await prisma.interes.findMany({
            where: {
                fecha_empenio: {
                    gte: new Date(anioInt, mesInt - 1, 1),
                    lt: new Date(anioInt, mesInt, 1)
                }
            },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                }
            },
            orderBy: { fecha_empenio: 'asc' }
        });

        const acumulado = intereses.reduce((total, interes) => total + parseFloat(interes.valor), 0);

        res.status(200).json({
            data: {
                mes: mesInt,
                anio: anioInt,
                intereses,
                acumulado: acumulado.toFixed(2)
            },
            status: 200
        });
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener historial de intereses por mes: ' + e.message, status: 500 });
    }
};