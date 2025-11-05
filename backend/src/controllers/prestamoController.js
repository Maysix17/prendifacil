import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const registrarPrestamo = async (req, res) => {
    try {
        const { empenio, valor, fecha_prestamo, estado } = req.body;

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

        const prestamo = await prisma.prestamo.create({
            data: {
                empenio: parseInt(empenio),
                valor: parseFloat(valor),
                fecha_prestamo: fecha_prestamo ? new Date(fecha_prestamo) : new Date(),
                estado: estado || 'activo'
            },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true,
                        articulos: {
                            include: {
                                tipoRel: true
                            }
                        }
                    }
                }
            }
        });

        if (prestamo) {
            // Registro automático de intereses mensuales
            const tasaInteres = parseFloat(empenioExiste.interes);
            const meses = empenioExiste.meses;
            const valorPrestamo = parseFloat(valor);
            const interesMensual = (valorPrestamo * tasaInteres / 100) / meses;

            const intereses = [];
            for (let mes = 1; mes <= meses; mes++) {
                const fechaMes = new Date(fecha_prestamo || new Date());
                fechaMes.setMonth(fechaMes.getMonth() + mes - 1);

                const interes = await prisma.interes.create({
                    data: {
                        empenio: parseInt(empenio),
                        mes: mes,
                        valor: interesMensual,
                        fecha_empenio: fechaMes,
                        estado: 'pendiente'
                    }
                });
                intereses.push(interes);
            }

            res.status(200).json({
                message: 'Préstamo registrado con éxito e intereses generados automáticamente',
                status: 200,
                data: { prestamo, intereses }
            });
        } else {
            res.status(404).json({ message: 'No se registró el préstamo', status: 404 });
        }
    } catch (e) {
        res.status(500).json({
            message: 'Error al registrar préstamo: ' + e.message,
            status: 500
        });
    }
};

export const listarPrestamos = async (req, res) => {
    try {
        const prestamos = await prisma.prestamo.findMany({
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true,
                        articulos: {
                            include: {
                                tipoRel: true
                            }
                        }
                    }
                }
            },
            orderBy: { fecha_prestamo: 'desc' }
        });
        res.status(200).json({ data: prestamos, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al listar préstamos: ' + e.message, status: 500 });
    }
};

export const obtenerPrestamo = async (req, res) => {
    try {
        const id_prestamo = parseInt(req.params.id_prestamo);
        const prestamo = await prisma.prestamo.findUnique({
            where: { id_prestamo },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true,
                        articulos: {
                            include: {
                                tipoRel: true
                            }
                        }
                    }
                }
            }
        });

        if (prestamo) {
            res.status(200).json({ data: prestamo, status: 200 });
        } else {
            res.status(404).json({ message: 'Préstamo no encontrado', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener préstamo: ' + e.message, status: 500 });
    }
};

export const actualizarPrestamo = async (req, res) => {
    try {
        const { empenio, valor, fecha_prestamo, estado } = req.body;
        const id_prestamo = parseInt(req.params.id_prestamo);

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

        const prestamo = await prisma.prestamo.update({
            where: { id_prestamo },
            data: {
                empenio: empenio ? parseInt(empenio) : undefined,
                valor: valor ? parseFloat(valor) : undefined,
                fecha_prestamo: fecha_prestamo ? new Date(fecha_prestamo) : undefined,
                estado
            },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true,
                        articulos: {
                            include: {
                                tipoRel: true
                            }
                        }
                    }
                }
            }
        });

        if (prestamo) {
            res.status(200).json({ message: 'Préstamo actualizado', status: 200, data: prestamo });
        } else {
            res.status(404).json({ message: 'No se actualizó el préstamo', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al actualizar préstamo: ' + e.message, status: 500 });
    }
};

export const eliminarPrestamo = async (req, res) => {
    try {
        const id_prestamo = parseInt(req.params.id_prestamo);
        const prestamo = await prisma.prestamo.delete({
            where: { id_prestamo }
        });

        if (prestamo) {
            res.status(200).json({ message: 'Préstamo eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el préstamo', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al eliminar préstamo: ' + e.message, status: 500 });
    }
};

// Obtener préstamos por empeño
export const obtenerPrestamosPorEmpenio = async (req, res) => {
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

        const prestamos = await prisma.prestamo.findMany({
            where: { empenio: id_empenio },
            orderBy: { fecha_prestamo: 'desc' }
        });

        res.status(200).json({ data: prestamos, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener préstamos del empeño: ' + e.message, status: 500 });
    }
};

// Marcar préstamo como liquidado
export const marcarPrestamoLiquidado = async (req, res) => {
    try {
        const id_prestamo = parseInt(req.params.id_prestamo);

        const prestamo = await prisma.prestamo.update({
            where: { id_prestamo },
            data: { estado: 'liquidado' },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                }
            }
        });

        if (prestamo) {
            res.status(200).json({
                message: 'Préstamo marcado como liquidado',
                status: 200,
                data: prestamo
            });
        } else {
            res.status(404).json({ message: 'Préstamo no encontrado', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al marcar préstamo como liquidado: ' + e.message, status: 500 });
    }
};