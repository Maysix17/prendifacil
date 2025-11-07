import { PrismaClient } from '@prisma/client';

// Inicializar cliente de Prisma para interactuar con la base de datos
const prisma = new PrismaClient();

// Función para registrar un nuevo tipo de artículo en el sistema
export const registrarTipoArticulo = async (req, res) => {
    try {
        // Extraer el nombre del tipo de artículo del cuerpo de la solicitud
        const { nombres } = req.body;

        // Verificar que no exista ya un tipo de artículo con el mismo nombre
        const tipoExistente = await prisma.tipoArticulo.findFirst({
            where: {
                nombres: nombres // Buscar por nombre exacto
            }
        });

        if (tipoExistente) {
            return res.status(400).json({
                message: 'Ya existe un tipo de artículo con este nombre',
                status: 400
            });
        }

        // Crear el nuevo tipo de artículo en la base de datos
        const tipoArticulo = await prisma.tipoArticulo.create({
            data: { nombres }, // Solo el nombre es requerido
            include: {
                // Sin relaciones incluidas por ahora
            }
        });

        // Verificar si el tipo de artículo se creó correctamente y responder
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
        // Manejar errores de base de datos
        res.status(500).json({
            message: 'Error al registrar tipo de artículo: ' + e.message,
            status: 500
        });
    }
};

// Función para obtener todos los tipos de artículo registrados en el sistema
export const listarTiposArticulo = async (req, res) => {
    try {
        // Obtener todos los tipos de artículo con sus artículos relacionados y conteo
        const tiposArticulo = await prisma.tipoArticulo.findMany({
            include: {
                articulos: true, // Lista de artículos de cada tipo
                _count: {
                    select: { articulos: true } // Conteo de artículos por tipo
                }
            },
            orderBy: { nombres: 'asc' } // Ordenar alfabéticamente por nombre
        });
        // Responder con la lista completa de tipos de artículo
        res.status(200).json({ data: tiposArticulo, status: 200 });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al listar tipos de artículo: ' + e.message, status: 500 });
    }
};

// Función para obtener un tipo de artículo específico por su ID
export const obtenerTipoArticulo = async (req, res) => {
    try {
        // Obtener el ID del tipo de artículo desde los parámetros de la URL
        const id_tipo_articulo = parseInt(req.params.id_tipo_articulo);
        // Buscar el tipo de artículo en la base de datos con sus relaciones
        const tipoArticulo = await prisma.tipoArticulo.findUnique({
            where: { id_tipo_articulo }, // Buscar por ID único
            include: {
                articulos: true, // Lista de artículos de este tipo
                _count: {
                    select: { articulos: true } // Conteo de artículos
                }
            }
        });

        // Verificar si el tipo de artículo existe y responder apropiadamente
        if (tipoArticulo) {
            res.status(200).json({ data: tipoArticulo, status: 200 });
        } else {
            res.status(404).json({ message: 'Tipo de artículo no encontrado', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al obtener tipo de artículo: ' + e.message, status: 500 });
    }
};

// Función para actualizar los datos de un tipo de artículo existente
export const actualizarTipoArticulo = async (req, res) => {
    try {
        // Extraer el nuevo nombre del cuerpo de la solicitud
        const { nombres } = req.body;
        // Obtener ID del tipo de artículo desde los parámetros de la URL
        const id_tipo_articulo = parseInt(req.params.id_tipo_articulo);

        // Validar que no exista otro tipo de artículo con el mismo nombre (excluyendo el actual)
        if (nombres) {
            const tipoExistente = await prisma.tipoArticulo.findFirst({
                where: {
                    AND: [
                        { nombres: nombres }, // Nombre a verificar
                        { id_tipo_articulo: { not: id_tipo_articulo } } // Excluir el tipo actual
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

        // Actualizar el tipo de artículo en la base de datos
        const tipoArticulo = await prisma.tipoArticulo.update({
            where: { id_tipo_articulo }, // Identificar el tipo a actualizar
            data: { nombres }, // Actualizar el nombre
            include: {
                articulos: true, // Incluir lista de artículos
                _count: {
                    select: { articulos: true } // Incluir conteo de artículos
                }
            }
        });

        // Verificar si la actualización fue exitosa
        if (tipoArticulo) {
            res.status(200).json({ message: 'Tipo de artículo actualizado', status: 200, data: tipoArticulo });
        } else {
            res.status(404).json({ message: 'No se actualizó el tipo de artículo', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al actualizar tipo de artículo: ' + e.message, status: 500 });
    }
};

// Función para eliminar un tipo de artículo del sistema
export const eliminarTipoArticulo = async (req, res) => {
    try {
        // Obtener el ID del tipo de artículo desde los parámetros de la URL
        const id_tipo_articulo = parseInt(req.params.id_tipo_articulo);

        // Verificar si el tipo de artículo tiene artículos asociados que impidan su eliminación
        const tieneArticulos = await prisma.articulo.findFirst({
            where: { tipo: id_tipo_articulo } // Buscar artículos con este tipo
        });

        if (tieneArticulos) {
            return res.status(400).json({
                message: 'No se puede eliminar el tipo de artículo porque tiene artículos asociados. Primero debe eliminar o reasignar los artículos.',
                status: 400
            });
        }

        // Eliminar el tipo de artículo de la base de datos
        const tipoArticulo = await prisma.tipoArticulo.delete({
            where: { id_tipo_articulo } // Identificar el tipo a eliminar
        });

        // Verificar si la eliminación fue exitosa
        if (tipoArticulo) {
            res.status(200).json({ message: 'Tipo de artículo eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el tipo de artículo', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos (ej: restricciones de clave foránea)
        res.status(500).json({ message: 'Error al eliminar tipo de artículo: ' + e.message, status: 500 });
    }
};

// Función para buscar tipos de artículo por término de búsqueda en el nombre
export const buscarTipoArticulo = async (req, res) => {
    try {
        // Obtener el término de búsqueda desde los parámetros de la URL
        const { termino } = req.params;

        // Buscar tipos de artículo que contengan el término en su nombre
        const tiposArticulo = await prisma.tipoArticulo.findMany({
            where: {
                nombres: {
                    contains: termino // Búsqueda parcial (contiene el término)
                }
            },
            include: {
                articulos: true, // Lista de artículos de cada tipo encontrado
                _count: {
                    select: { articulos: true } // Conteo de artículos por tipo
                }
            },
            orderBy: { nombres: 'asc' } // Ordenar alfabéticamente
        });

        // Responder con los resultados de la búsqueda
        res.status(200).json({ data: tiposArticulo, status: 200 });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al buscar tipos de artículo: ' + e.message, status: 500 });
    }
};