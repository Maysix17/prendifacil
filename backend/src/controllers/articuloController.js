
import { PrismaClient } from '@prisma/client';

// Inicializar cliente de Prisma para interactuar con la base de datos
const prisma = new PrismaClient();

// Definir los estados válidos que puede tener un artículo en el sistema de empeños
const ESTADOS_VALIDOS = ['empeñado', 'retirado'];

// Función para registrar un nuevo artículo en el sistema
export const registrarArticulo = async (req, res) => {
    try {
        // Extraer datos del cuerpo de la solicitud
        const { empenio, tipo, descripcion, estado } = req.body;

        // Validar que el estado proporcionado sea uno de los valores permitidos
        if (estado && !ESTADOS_VALIDOS.includes(estado)) {
            return res.status(400).json({
                message: 'Estado inválido. Solo se permiten: empeñado, retirado',
                status: 400
            });
        }

        // Verificar que el empeño al que se asociará el artículo existe en la base de datos
        const empenioExiste = await prisma.empenio.findUnique({
            where: { id_empenio: parseInt(empenio) }
        });

        if (!empenioExiste) {
            return res.status(404).json({
                message: 'Empeño no encontrado',
                status: 404
            });
        }

        // Verificar que el tipo de artículo especificado existe en la base de datos
        const tipoExiste = await prisma.tipoArticulo.findUnique({
            where: { id_tipo_articulo: parseInt(tipo) }
        });

        if (!tipoExiste) {
            return res.status(404).json({
                message: 'Tipo de artículo no encontrado',
                status: 404
            });
        }

        // Crear el nuevo artículo en la base de datos con las relaciones incluidas
        const articulo = await prisma.articulo.create({
            data: {
                empenio: parseInt(empenio), // ID del empeño asociado
                tipo: parseInt(tipo), // ID del tipo de artículo
                descripcion, // Descripción del artículo
                estado: estado || 'empeñado' // Estado por defecto si no se proporciona
            },
            include: {
                empenioRel: true, // Incluir datos del empeño relacionado
                tipoRel: true // Incluir datos del tipo de artículo relacionado
            }
        });

        // Verificar si el artículo se creó correctamente y responder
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
        // Manejar errores y responder con mensaje de error
        res.status(500).json({
            message: 'Error al registrar artículo: ' + e.message,
            status: 500
        });
    }
};

// Función para obtener todos los artículos registrados en el sistema
export const listarArticulos = async (req, res) => {
    try {
        // Obtener todos los artículos con sus relaciones (empeño, usuario del empeño, tipo de artículo)
        // Ordenados por ID descendente (más recientes primero)
        const articulos = await prisma.articulo.findMany({
            include: {
                empenioRel: { // Datos del empeño asociado
                    include: {
                        usuarioRel: true // Datos del usuario propietario del empeño
                    }
                },
                tipoRel: true // Datos del tipo de artículo
            },
            orderBy: { id_articulo: 'desc' } // Ordenar por ID descendente
        });
        // Responder con la lista de artículos
        res.status(200).json({ data: articulos, status: 200 });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al listar artículos: ' + e.message, status: 500 });
    }
};

// Función para obtener un artículo específico por su ID
export const obtenerArticulo = async (req, res) => {
    try {
        // Obtener el ID del artículo desde los parámetros de la URL
        const id_articulo = parseInt(req.params.id_articulo);
        // Buscar el artículo en la base de datos con sus relaciones
        const articulo = await prisma.articulo.findUnique({
            where: { id_articulo }, // Buscar por ID único
            include: {
                empenioRel: { // Incluir datos del empeño
                    include: {
                        usuarioRel: true // Incluir datos del usuario del empeño
                    }
                },
                tipoRel: true // Incluir datos del tipo de artículo
            }
        });

        // Verificar si el artículo existe y responder apropiadamente
        if (articulo) {
            res.status(200).json({ data: articulo, status: 200 });
        } else {
            res.status(404).json({ message: 'Artículo no encontrado', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al obtener artículo: ' + e.message, status: 500 });
    }
};

// Función para actualizar los datos de un artículo existente
export const actualizarArticulo = async (req, res) => {
    try {
        // Extraer datos del cuerpo de la solicitud
        const { empenio, tipo, descripcion, estado } = req.body;
        // Obtener ID del artículo desde los parámetros de la URL
        const id_articulo = parseInt(req.params.id_articulo);

        // Validar que el estado sea uno de los valores permitidos si se proporciona
        if (estado && !ESTADOS_VALIDOS.includes(estado)) {
            return res.status(400).json({
                message: 'Estado inválido. Solo se permiten: empeñado, retirado',
                status: 400
            });
        }

        // Validar que el empeño existe si se proporciona uno nuevo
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

        // Validar que el tipo de artículo existe si se proporciona uno nuevo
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

        // Actualizar el artículo en la base de datos con los nuevos datos
        const articulo = await prisma.articulo.update({
            where: { id_articulo }, // Identificar el artículo a actualizar
            data: {
                empenio: empenio ? parseInt(empenio) : undefined, // Actualizar empeño si se proporciona
                tipo: tipo ? parseInt(tipo) : undefined, // Actualizar tipo si se proporciona
                descripcion, // Actualizar descripción
                estado // Actualizar estado
            },
            include: {
                empenioRel: { // Incluir datos del empeño actualizado
                    include: {
                        usuarioRel: true // Incluir datos del usuario
                    }
                },
                tipoRel: true // Incluir datos del tipo de artículo
            }
        });

        // Verificar si la actualización fue exitosa
        if (articulo) {
            res.status(200).json({ message: 'Artículo actualizado', status: 200, data: articulo });
        } else {
            res.status(404).json({ message: 'No se actualizó el artículo', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al actualizar artículo: ' + e.message, status: 500 });
    }
};

// Función para eliminar un artículo del sistema
export const eliminarArticulo = async (req, res) => {
    try {
        // Obtener el ID del artículo desde los parámetros de la URL
        const id_articulo = parseInt(req.params.id_articulo);
        // Eliminar el artículo de la base de datos
        const articulo = await prisma.articulo.delete({
            where: { id_articulo } // Identificar el artículo a eliminar
        });

        // Verificar si la eliminación fue exitosa
        if (articulo) {
            res.status(200).json({ message: 'Artículo eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el artículo', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos (ej: restricciones de clave foránea)
        res.status(500).json({ message: 'Error al eliminar artículo: ' + e.message, status: 500 });
    }
};

// Función para obtener todos los artículos asociados a un empeño específico
export const obtenerArticulosPorEmpenio = async (req, res) => {
    try {
        // Obtener el ID del empeño desde los parámetros de la URL
        const id_empenio = parseInt(req.params.id_empenio);

        // Verificar que el empeño existe antes de buscar sus artículos
        const empenioExiste = await prisma.empenio.findUnique({
            where: { id_empenio } // Buscar empeño por ID
        });

        if (!empenioExiste) {
            return res.status(404).json({
                message: 'Empeño no encontrado',
                status: 404
            });
        }

        // Obtener todos los artículos asociados al empeño especificado
        const articulos = await prisma.articulo.findMany({
            where: { empenio: id_empenio }, // Filtrar por ID del empeño
            include: {
                tipoRel: true // Incluir datos del tipo de artículo
            },
            orderBy: { id_articulo: 'desc' } // Ordenar por ID descendente
        });

        // Responder con la lista de artículos del empeño
        res.status(200).json({ data: articulos, status: 200 });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al obtener artículos del empeño: ' + e.message, status: 500 });
    }
};