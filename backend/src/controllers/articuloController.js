
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Estados válidos para artículos
const ESTADOS_VALIDOS = ['empeñado', 'retirado'];

export const registrarArticulo = async (req, res) => {
    try {
        const { empenio, tipo, descripcion, estado } = req.body;

        // Validar estado
        if (estado && !ESTADOS_VALIDOS.includes(estado)) {
            return res.status(400).json({
                message: 'Estado inválido. Solo se permiten: empeñado, retirado',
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

        // Verificar que el tipo de artículo existe
        const tipoExiste = await prisma.tipoArticulo.findUnique({
            where: { id_tipo_articulo: parseInt(tipo) }
        });

        if (!tipoExiste) {
            return res.status(404).json({
                message: 'Tipo de artículo no encontrado',
                status: 404
            });
        }

        const articulo = await prisma.articulo.create({
            data: {
                empenio: parseInt(empenio),
                tipo: parseInt(tipo),
                descripcion,
                estado: estado || 'empeñado'
            },
            include: {
                empenioRel: true,
                tipoRel: true
            }
        });

        if (articulo) {
            res.status(200).json({
                message: 'Artículo registrado con éxito',
                status: 200,
                data: articulo
            });
        } else {
            res.status(404).json({ message: 'No se registró el artículo', status: 404 });
        }
    } catch (e) {
        res.status(500).json({
            message: 'Error al registrar artículo: ' + e.message,
            status: 500
        });
    }
};

export const listarArticulos = async (req, res) => {
    try {
        const articulos = await prisma.articulo.findMany({
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                },
                tipoRel: true
            },
            orderBy: { id_articulo: 'desc' }
        });
        res.status(200).json({ data: articulos, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al listar artículos: ' + e.message, status: 500 });
    }
};

export const obtenerArticulo = async (req, res) => {
    try {
        const id_articulo = parseInt(req.params.id_articulo);
        const articulo = await prisma.articulo.findUnique({
            where: { id_articulo },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                },
                tipoRel: true
            }
        });

        if (articulo) {
            res.status(200).json({ data: articulo, status: 200 });
        } else {
            res.status(404).json({ message: 'Artículo no encontrado', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener artículo: ' + e.message, status: 500 });
    }
};

export const actualizarArticulo = async (req, res) => {
    try {
        const { empenio, tipo, descripcion, estado } = req.body;
        const id_articulo = parseInt(req.params.id_articulo);

        // Validar estado
        if (estado && !ESTADOS_VALIDOS.includes(estado)) {
            return res.status(400).json({
                message: 'Estado inválido. Solo se permiten: empeñado, retirado',
                status: 400
            });
        }

        // Validar relaciones si se proporcionan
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

        if (tipo) {
            const tipoExiste = await prisma.tipoArticulo.findUnique({
                where: { id_tipo_articulo: parseInt(tipo) }
            });
            if (!tipoExiste) {
                return res.status(404).json({
                    message: 'Tipo de artículo no encontrado',
                    status: 404
                });
            }
        }

        const articulo = await prisma.articulo.update({
            where: { id_articulo },
            data: {
                empenio: empenio ? parseInt(empenio) : undefined,
                tipo: tipo ? parseInt(tipo) : undefined,
                descripcion,
                estado
            },
            include: {
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                },
                tipoRel: true
            }
        });

        if (articulo) {
            res.status(200).json({ message: 'Artículo actualizado', status: 200, data: articulo });
        } else {
            res.status(404).json({ message: 'No se actualizó el artículo', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al actualizar artículo: ' + e.message, status: 500 });
    }
};

export const eliminarArticulo = async (req, res) => {
    try {
        const id_articulo = parseInt(req.params.id_articulo);
        const articulo = await prisma.articulo.delete({
            where: { id_articulo }
        });

        if (articulo) {
            res.status(200).json({ message: 'Artículo eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el artículo', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al eliminar artículo: ' + e.message, status: 500 });
    }
};

// Buscar artículos por empeño
export const obtenerArticulosPorEmpenio = async (req, res) => {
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

        const articulos = await prisma.articulo.findMany({
            where: { empenio: id_empenio },
            include: {
                tipoRel: true
            },
            orderBy: { id_articulo: 'desc' }
        });

        res.status(200).json({ data: articulos, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener artículos del empeño: ' + e.message, status: 500 });
    }
};