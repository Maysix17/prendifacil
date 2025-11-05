import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const registrarTipoArticulo = async (req, res) => {
    try {
        const { nombres } = req.body;

        // Validar duplicados
        const tipoExistente = await prisma.tipoArticulo.findFirst({
            where: {
                nombres: nombres
            }
        });

        if (tipoExistente) {
            return res.status(400).json({
                message: 'Ya existe un tipo de artículo con este nombre',
                status: 400
            });
        }

        const tipoArticulo = await prisma.tipoArticulo.create({
            data: { nombres },
            include: {
                
            }
        });

        if (tipoArticulo) {
            res.status(200).json({
                message: 'Tipo de artículo registrado con éxito',
                status: 200,
                data: tipoArticulo
            });
        } else {
            res.status(404).json({ message: 'No se registró el tipo de artículo', status: 404 });
        }
    } catch (e) {
        res.status(500).json({
            message: 'Error al registrar tipo de artículo: ' + e.message,
            status: 500
        });
    }
};

export const listarTiposArticulo = async (req, res) => {
    try {
        const tiposArticulo = await prisma.tipoArticulo.findMany({
            include: {
                articulos: true,
                _count: {
                    select: { articulos: true }
                }
            },
            orderBy: { nombres: 'asc' }
        });
        res.status(200).json({ data: tiposArticulo, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al listar tipos de artículo: ' + e.message, status: 500 });
    }
};

export const obtenerTipoArticulo = async (req, res) => {
    try {
        const id_tipo_articulo = parseInt(req.params.id_tipo_articulo);
        const tipoArticulo = await prisma.tipoArticulo.findUnique({
            where: { id_tipo_articulo },
            include: {
                articulos: true,
                _count: {
                    select: { articulos: true }
                }
            }
        });

        if (tipoArticulo) {
            res.status(200).json({ data: tipoArticulo, status: 200 });
        } else {
            res.status(404).json({ message: 'Tipo de artículo no encontrado', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al obtener tipo de artículo: ' + e.message, status: 500 });
    }
};

export const actualizarTipoArticulo = async (req, res) => {
    try {
        const { nombres } = req.body;
        const id_tipo_articulo = parseInt(req.params.id_tipo_articulo);

        // Validar duplicados (excluyendo el tipo actual)
        if (nombres) {
            const tipoExistente = await prisma.tipoArticulo.findFirst({
                where: {
                    AND: [
                        { nombres: nombres },
                        { id_tipo_articulo: { not: id_tipo_articulo } }
                    ]
                }
            });

            if (tipoExistente) {
                return res.status(400).json({
                    message: 'Ya existe otro tipo de artículo con este nombre',
                    status: 400
                });
            }
        }

        const tipoArticulo = await prisma.tipoArticulo.update({
            where: { id_tipo_articulo },
            data: { nombres },
            include: {
                articulos: true,
                _count: {
                    select: { articulos: true }
                }
            }
        });

        if (tipoArticulo) {
            res.status(200).json({ message: 'Tipo de artículo actualizado', status: 200, data: tipoArticulo });
        } else {
            res.status(404).json({ message: 'No se actualizó el tipo de artículo', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al actualizar tipo de artículo: ' + e.message, status: 500 });
    }
};

export const eliminarTipoArticulo = async (req, res) => {
    try {
        const id_tipo_articulo = parseInt(req.params.id_tipo_articulo);

        // Verificar si tiene artículos asociados
        const tieneArticulos = await prisma.articulo.findFirst({
            where: { tipo: id_tipo_articulo }
        });

        if (tieneArticulos) {
            return res.status(400).json({
                message: 'No se puede eliminar el tipo de artículo porque tiene artículos asociados',
                status: 400
            });
        }

        const tipoArticulo = await prisma.tipoArticulo.delete({
            where: { id_tipo_articulo }
        });

        if (tipoArticulo) {
            res.status(200).json({ message: 'Tipo de artículo eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el tipo de artículo', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al eliminar tipo de artículo: ' + e.message, status: 500 });
    }
};

// Buscar tipos de artículo por nombre
export const buscarTipoArticulo = async (req, res) => {
    try {
        const { termino } = req.params;

        const tiposArticulo = await prisma.tipoArticulo.findMany({
            where: {
                nombres: {
                    contains: termino
                }
            },
            include: {
                articulos: true,
                _count: {
                    select: { articulos: true }
                }
            },
            orderBy: { nombres: 'asc' }
        });

        res.status(200).json({ data: tiposArticulo, status: 200 });
    } catch (e) {
        res.status(500).json({ message: 'Error al buscar tipos de artículo: ' + e.message, status: 500 });
    }
};