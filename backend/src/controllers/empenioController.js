import { PrismaClient } from '@prisma/client';

// Inicializar cliente de Prisma para interactuar con la base de datos
const prisma = new PrismaClient();

// Función para registrar un nuevo empeño en el sistema
export const registrarEmpenio = async (req, res) => {
    try {
        // Extraer datos del cuerpo de la solicitud
        const { usuario, descripcion, interes, meses, articulos } = req.body;

        // Validar que todos los campos requeridos estén presentes
        if (!usuario || !descripcion || !interes || !meses) {
            return res.status(400).json({
                message: 'Faltan campos requeridos: usuario, descripcion, interes, meses',
                status: 400
            });
        }

        // Verificar que el usuario propietario del empeño existe en la base de datos
        const usuarioExiste = await prisma.usuario.findUnique({
            where: { id_usuario: parseInt(usuario) }
        });

        if (!usuarioExiste) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
                status: 404
            });
        }

        // Crear el registro del empeño en la base de datos
        const empenio = await prisma.empenio.create({
            data: {
                usuario: parseInt(usuario), // ID del usuario propietario
                descripcion, // Descripción del empeño
                interes: parseFloat(interes), // Tasa de interés mensual
                meses: parseInt(meses) // Número de meses del empeño
            }
        });

        // Calcular el interés total acumulado para mostrar información
        const interesPorcentaje = parseFloat(interes);
        const numeroMeses = parseInt(meses);
        const interesMensual = interesPorcentaje; // Interés mensual fijo
        const interesTotalAcumulado = interesPorcentaje * numeroMeses; // Interés total del período

        // Si se proporcionaron artículos, asociarlos al empeño recién creado
        if (articulos && articulos.length > 0) {
            // Validar que los estados de los artículos sean válidos
            for (const articulo of articulos) {
                if (articulo.estado && !['empeñado', 'retirado'].includes(articulo.estado)) {
                    return res.status(400).json({
                        message: 'Estado de artículo inválido. Solo se permiten: empeñado, retirado',
                        status: 400
                    });
                }
            }

            // Preparar datos de artículos para inserción masiva
            const articulosData = articulos.map(art => ({
                empenio: empenio.id_empenio, // Asociar al empeño creado
                tipo: parseInt(art.tipo), // ID del tipo de artículo
                descripcion: art.descripcion, // Descripción del artículo
                estado: art.estado || 'empeñado' // Estado por defecto
            }));

            // Insertar todos los artículos en la base de datos
            await prisma.articulo.createMany({
                data: articulosData
            });

            // Nota: Los intereses se generan cuando se registra el préstamo, no aquí
        }

        // Obtener el empeño completo con todas sus relaciones para la respuesta
        const empenioCompleto = await prisma.empenio.findUnique({
            where: { id_empenio: empenio.id_empenio },
            include: {
                usuarioRel: true, // Datos del usuario propietario
                articulos: { // Lista de artículos asociados
                    include: {
                        tipoRel: true // Datos del tipo de cada artículo
                    }
                }
            }
        });

        // Responder con éxito incluyendo cálculos de interés
        res.status(200).json({
            message: 'Empeño registrado con éxito',
            status: 200,
            data: {
                ...empenioCompleto,
                calculo_interes: {
                    interes_mensual: interesMensual, // Interés mensual
                    meses: numeroMeses, // Número de meses
                    interes_total: interesTotalAcumulado // Interés total acumulado
                }
            }
        });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({
            message: 'Error al registrar empeño: ' + e.message,
            status: 500
        });
    }
};

// Función para obtener todos los empeños registrados en el sistema
export const listarEmpenios = async (req, res) => {
    try {
        // Obtener todos los empeños con sus relaciones completas
        const empenios = await prisma.empenio.findMany({
            include: {
                usuarioRel: true, // Datos del usuario propietario
                articulos: { // Lista de artículos del empeño
                    include: {
                        tipoRel: true // Tipo de cada artículo
                    }
                },
                prestamos: true, // Préstamos asociados al empeño
                intereses: true // Registros de intereses del empeño
            },
            orderBy: { id_empenio: 'desc' } // Ordenar por ID descendente (más recientes primero)
        });
        // Responder con la lista completa de empeños
        res.status(200).json({ data: empenios, status: 200 });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al listar empeños: ' + e.message, status: 500 });
    }
};

// Función para obtener un empeño específico por su ID
export const obtenerEmpenio = async (req, res) => {
    try {
        // Obtener el ID del empeño desde los parámetros de la URL
        const id_empenio = parseInt(req.params.id_empenio);
        // Buscar el empeño en la base de datos con todas sus relaciones
        const empenio = await prisma.empenio.findUnique({
            where: { id_empenio }, // Buscar por ID único
            include: {
                usuarioRel: true, // Datos del usuario propietario
                articulos: { // Lista de artículos del empeño
                    include: {
                        tipoRel: true // Tipo de cada artículo
                    }
                },
                prestamos: true, // Préstamos asociados
                intereses: true // Registros de intereses
            }
        });

        // Verificar si el empeño existe y responder apropiadamente
        if (empenio) {
            res.status(200).json({ data: empenio, status: 200 });
        } else {
            res.status(404).json({ message: 'Empeño no encontrado', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al obtener empeño: ' + e.message, status: 500 });
    }
};

// Función para actualizar los datos de un empeño existente
export const actualizarEmpenio = async (req, res) => {
    try {
        // Extraer datos del cuerpo de la solicitud
        const { usuario, descripcion, interes, meses } = req.body;
        // Obtener ID del empeño desde los parámetros de la URL
        const id_empenio = parseInt(req.params.id_empenio);

        // Actualizar el empeño en la base de datos con los nuevos datos
        const empenio = await prisma.empenio.update({
            where: { id_empenio }, // Identificar el empeño a actualizar
            data: {
                usuario: usuario ? parseInt(usuario) : undefined, // Actualizar usuario si se proporciona
                descripcion, // Actualizar descripción
                interes: interes ? parseFloat(interes) : undefined, // Actualizar interés si se proporciona
                meses: meses ? parseInt(meses) : undefined // Actualizar meses si se proporciona
            },
            include: {
                usuarioRel: true, // Incluir datos del usuario actualizado
                articulos: { // Incluir lista de artículos
                    include: {
                        tipoRel: true // Tipo de cada artículo
                    }
                }
            }
        });

        // Verificar si la actualización fue exitosa
        if (empenio) {
            res.status(200).json({ message: 'Empeño actualizado', status: 200, data: empenio });
        } else {
            res.status(404).json({ message: 'No se actualizó el empeño', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al actualizar empeño: ' + e.message, status: 500 });
    }
};

// Función para eliminar un empeño del sistema
export const eliminarEmpenio = async (req, res) => {
    try {
        // Obtener el ID del empeño desde los parámetros de la URL
        const id_empenio = parseInt(req.params.id_empenio);

        // Verificar si el empeño tiene préstamos asociados que impidan su eliminación
        const tienePrestamos = await prisma.prestamo.findFirst({
            where: { empenio: id_empenio }
        });

        // Verificar si el empeño tiene registros de intereses asociados
        const tieneIntereses = await prisma.interes.findFirst({
            where: { empenio: id_empenio }
        });

        // Si tiene préstamos o intereses, no permitir la eliminación
        if (tienePrestamos || tieneIntereses) {
            return res.status(400).json({
                message: 'No se puede eliminar el empeño porque tiene préstamos o intereses asociados. Primero debe eliminar o transferir los préstamos e intereses.',
                status: 400
            });
        }

        // Eliminar primero todos los artículos asociados al empeño (relación dependiente)
        await prisma.articulo.deleteMany({
            where: { empenio: id_empenio }
        });

        // Eliminar el empeño de la base de datos
        const empenio = await prisma.empenio.delete({
            where: { id_empenio } // Identificar el empeño a eliminar
        });

        // Verificar si la eliminación fue exitosa
        if (empenio) {
            res.status(200).json({ message: 'Empeño eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el empeño', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos (ej: restricciones de clave foránea)
        res.status(500).json({ message: 'Error al eliminar empeño: ' + e.message, status: 500 });
    }
};