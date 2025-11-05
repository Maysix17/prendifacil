import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const registrarEmpenio = async (req, res) => {
    try {
        const { usuario, descripcion, interes, meses, articulos } = req.body;

        // Validar campos requeridos
        if (!usuario || !descripcion || !interes || !meses) {
            return res.status(400).json({
                message: 'Faltan campos requeridos: usuario, descripcion, interes, meses',
                status: 400
            });
        }

        // Verificar que el usuario existe
        const usuarioExiste = await prisma.usuario.findUnique({
            where: { id_usuario: parseInt(usuario) }
        });

        if (!usuarioExiste) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
                status: 404
            });
        }

        const empenio = await prisma.empenio.create({
            data: {
                usuario: parseInt(usuario),
                descripcion,
                interes: parseFloat(interes),
                meses: parseInt(meses)
            }
        });

        // Cálculo automático de interés según meses
        const interesPorcentaje = parseFloat(interes);
        const numeroMeses = parseInt(meses);
        const interesMensual = interesPorcentaje;
        const interesTotalAcumulado = interesPorcentaje * numeroMeses;

        // Si hay artículos, asociarlos al empeño
        if (articulos && articulos.length > 0) {
            // Validar estados de artículos
            for (const articulo of articulos) {
                if (articulo.estado && !['empeñado', 'retirado'].includes(articulo.estado)) {
                    return res.status(400).json({
                        message: 'Estado de artículo inválido. Solo se permiten: empeñado, retirado',
                        status: 400
                    });
                }
            }

            const articulosData = articulos.map(art => ({
                empenio: empenio.id_empenio,
                tipo: parseInt(art.tipo),
                descripcion: art.descripcion,
                estado: art.estado || 'empeñado'
            }));

            await prisma.articulo.createMany({
                data: articulosData
            });
        }

        // Obtener el empeño con artículos incluidos
        const empenioCompleto = await prisma.empenio.findUnique({
            where: { id_empenio: empenio.id_empenio },
            include: {
                usuarioRel: true,
                articulos: {
                    include: {
                        tipoRel: true
                    }
                }
            }
        });

        res.status(200).json({
            message: 'Empeño registrado con éxito',
            status: 200,
            data: {
                ...empenioCompleto,
                calculo_interes: {
                    interes_mensual: interesMensual,
                    meses: numeroMeses,
                    interes_total: interesTotalAcumulado
                }
            }
        });
    } catch (e) {
        res.status(500).json({
            message: 'Error al registrar empeño: ' + e.message,
            status: 500
        });
    }
};

export const listarEmpenios = async (req, res) => {
    try {
        const empenios = await prisma.empenio.findMany({
            include: {
                usuarioRel: true,
                articulos: {
                    include: {
                        tipoRel: true
                    }
                },
                prestamos: true,
                intereses: true
            },
            orderBy: { id_empenio: 'desc' }
        });
        res.status(200).json({ data: empenios, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al listar empeños: ' + e.message, status: 500 });
    }
};

export const obtenerEmpenio = async (req, res) => {
    try {
        const id_empenio = parseInt(req.params.id_empenio);
        const empenio = await prisma.empenio.findUnique({
            where: { id_empenio },
            include: {
                usuarioRel: true,
                articulos: {
                    include: {
                        tipoRel: true
                    }
                },
                prestamos: true,
                intereses: true
            }
        });

        if (empenio) {
            res.status(200).json({ data: empenio, status: 200 });
        } else {
            res.status(404).json({ message: 'Empeño no encontrado', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener empeño: ' + e.message, status: 500 });
    }
};

export const actualizarEmpenio = async (req, res) => {
    try {
        const { usuario, descripcion, interes, meses } = req.body;
        const id_empenio = parseInt(req.params.id_empenio);

        const empenio = await prisma.empenio.update({
            where: { id_empenio },
            data: {
                usuario: usuario ? parseInt(usuario) : undefined,
                descripcion,
                interes: interes ? parseFloat(interes) : undefined,
                meses: meses ? parseInt(meses) : undefined
            },
            include: {
                usuarioRel: true,
                articulos: {
                    include: {
                        tipoRel: true
                    }
                }
            }
        });

        if (empenio) {
            res.status(200).json({ message: 'Empeño actualizado', status: 200, data: empenio });
        } else {
            res.status(404).json({ message: 'No se actualizó el empeño', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al actualizar empeño: ' + e.message, status: 500 });
    }
};

export const eliminarEmpenio = async (req, res) => {
    try {
        const id_empenio = parseInt(req.params.id_empenio);

        // Verificar si tiene préstamos o intereses asociados
        const tienePrestamos = await prisma.prestamo.findFirst({
            where: { empenio: id_empenio }
        });

        const tieneIntereses = await prisma.interes.findFirst({
            where: { empenio: id_empenio }
        });

        if (tienePrestamos || tieneIntereses) {
            return res.status(400).json({
                message: 'No se puede eliminar el empeño porque tiene préstamos o intereses asociados',
                status: 400
            });
        }

        // Eliminar artículos asociados primero
        await prisma.articulo.deleteMany({
            where: { empenio: id_empenio }
        });

        // Eliminar empeño
        const empenio = await prisma.empenio.delete({
            where: { id_empenio }
        });

        if (empenio) {
            res.status(200).json({ message: 'Empeño eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el empeño', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al eliminar empeño: ' + e.message, status: 500 });
    }
};