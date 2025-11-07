import { PrismaClient } from '@prisma/client';

// Inicializar cliente de Prisma para interactuar con la base de datos
const prisma = new PrismaClient();

// Función para registrar un nuevo registro de interés en el sistema
export const registrarInteres = async (req, res) => {
    try {
        // Extraer datos del cuerpo de la solicitud
        const { empenio, mes, valor, fecha_empenio, estado } = req.body;

        // Validar que el campo empeño sea obligatorio
        if (!empenio) {
            return res.status(400).json({
                message: 'El campo empenio es obligatorio',
                status: 400
            });
        }

        // Verificar que el empeño al que se asociará el interés existe
        const empenioExiste = await prisma.empenio.findUnique({
            where: { id_empenio: parseInt(empenio) }
        });

        if (!empenioExiste) {
            return res.status(404).json({
                message: 'Empeño no encontrado',
                status: 404
            });
        }

        // Crear el registro de interés en la base de datos
        const interes = await prisma.interes.create({
            data: {
                empenio: parseInt(empenio), // ID del empeño asociado
                mes: parseInt(mes), // Número del mes del interés
                valor: parseFloat(valor), // Monto del interés
                fecha_empenio: fecha_empenio ? new Date(fecha_empenio) : new Date(), // Fecha del interés
                estado: estado || 'pendiente' // Estado por defecto si no se proporciona
            },
            include: {
                empenioRel: { // Incluir datos del empeño relacionado
                    include: {
                        usuarioRel: true // Incluir datos del usuario propietario
                    }
                }
            }
        });

        // Verificar si el interés se creó correctamente y responder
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
        // Manejar errores de base de datos
        res.status(500).json({
            message: 'Error al registrar interés: ' + e.message,
            status: 500
        });
    }
};

// Función para obtener todos los registros de intereses en el sistema
export const listarIntereses = async (req, res) => {
    try {
        // Obtener todos los intereses con sus relaciones (empeño y usuario)
        // Ordenados por fecha descendente y luego por mes ascendente
        const intereses = await prisma.interes.findMany({
            include: {
                empenioRel: { // Datos del empeño asociado
                    include: {
                        usuarioRel: true // Datos del usuario propietario del empeño
                    }
                }
            },
            orderBy: [
                { fecha_empenio: 'desc' }, // Primero por fecha más reciente
                { mes: 'asc' } // Luego por mes ascendente
            ]
        });
        // Responder con la lista completa de intereses
        res.status(200).json({ data: intereses, status: 200 });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al listar intereses: ' + e.message, status: 500 });
    }
};

// Función para obtener un registro de interés específico por su ID
export const obtenerInteres = async (req, res) => {
    try {
        // Obtener el ID del interés desde los parámetros de la URL
        const id_interes = parseInt(req.params.id_interes);
        // Buscar el interés en la base de datos con sus relaciones
        const interes = await prisma.interes.findUnique({
            where: { id_interes }, // Buscar por ID único
            include: {
                empenioRel: { // Incluir datos del empeño asociado
                    include: {
                        usuarioRel: true // Incluir datos del usuario propietario
                    }
                }
            }
        });

        // Verificar si el interés existe y responder apropiadamente
        if (interes) {
            res.status(200).json({ data: interes, status: 200 });
        } else {
            res.status(404).json({ message: 'Interés no encontrado', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al obtener interés: ' + e.message, status: 500 });
    }
};

// Función para actualizar los datos de un registro de interés existente
export const actualizarInteres = async (req, res) => {
    try {
        // Extraer datos del cuerpo de la solicitud
        const { empenio, mes, valor, fecha_empenio, estado } = req.body;
        // Obtener ID del interés desde los parámetros de la URL
        const id_interes = parseInt(req.params.id_interes);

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

        // Actualizar el registro de interés en la base de datos
        const interes = await prisma.interes.update({
            where: { id_interes }, // Identificar el interés a actualizar
            data: {
                empenio: empenio ? parseInt(empenio) : undefined, // Actualizar empeño si se proporciona
                mes: mes ? parseInt(mes) : undefined, // Actualizar mes si se proporciona
                valor: valor ? parseFloat(valor) : undefined, // Actualizar valor si se proporciona
                fecha_empenio: fecha_empenio ? new Date(fecha_empenio) : undefined, // Actualizar fecha si se proporciona
                estado // Actualizar estado
            },
            include: {
                empenioRel: { // Incluir datos del empeño actualizado
                    include: {
                        usuarioRel: true // Incluir datos del usuario
                    }
                }
            }
        });

        // Verificar si la actualización fue exitosa
        if (interes) {
            res.status(200).json({ message: 'Interés actualizado', status: 200, data: interes });
        } else {
            res.status(404).json({ message: 'No se actualizó el interés', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al actualizar interés: ' + e.message, status: 500 });
    }
};

// Función para eliminar un registro de interés del sistema
export const eliminarInteres = async (req, res) => {
    try {
        // Obtener el ID del interés desde los parámetros de la URL
        const id_interes = parseInt(req.params.id_interes);

        // Verificar si el interés está pagado
        const interes = await prisma.interes.findUnique({
            where: { id_interes }
        });

        if (!interes) {
            return res.status(404).json({ message: 'Interés no encontrado', status: 404 });
        }

        // Si el interés está pagado, no permitir eliminación
        if (interes.estado === 'pagado') {
            return res.status(400).json({
                message: 'No se puede eliminar el interés porque ya está pagado. Los registros pagados deben mantenerse por integridad financiera.',
                status: 400
            });
        }

        // Eliminar el registro de interés de la base de datos
        const interesEliminado = await prisma.interes.delete({
            where: { id_interes } // Identificar el interés a eliminar
        });

        // Verificar si la eliminación fue exitosa
        if (interesEliminado) {
            res.status(200).json({ message: 'Interés eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el interés', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos (ej: restricciones de clave foránea)
        res.status(500).json({ message: 'Error al eliminar interés: ' + e.message, status: 500 });
    }
};

// Función para obtener todos los intereses asociados a un empeño específico
export const obtenerInteresesPorEmpenio = async (req, res) => {
    try {
        // Obtener el ID del empeño desde los parámetros de la URL
        const id_empenio = parseInt(req.params.id_empenio);

        // Verificar que el empeño existe antes de buscar sus intereses
        const empenioExiste = await prisma.empenio.findUnique({
            where: { id_empenio } // Buscar empeño por ID
        });

        if (!empenioExiste) {
            return res.status(404).json({
                message: 'Empeño no encontrado',
                status: 404
            });
        }

        // Obtener todos los intereses asociados al empeño especificado
        const intereses = await prisma.interes.findMany({
            where: { empenio: id_empenio }, // Filtrar por ID del empeño
            orderBy: { mes: 'asc' } // Ordenar por mes ascendente
        });

        // Responder con la lista de intereses del empeño
        res.status(200).json({ data: intereses, status: 200 });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al obtener intereses del empeño: ' + e.message, status: 500 });
    }
};

// Función para marcar un registro de interés como pagado
export const marcarInteresPagado = async (req, res) => {
    try {
        // Obtener el ID del interés desde los parámetros de la URL
        const id_interes = parseInt(req.params.id_interes);

        // Actualizar el estado del interés a 'pagado'
        const interes = await prisma.interes.update({
            where: { id_interes }, // Identificar el interés a actualizar
            data: { estado: 'pagado' }, // Cambiar estado a pagado
            include: {
                empenioRel: { // Incluir datos del empeño
                    include: {
                        usuarioRel: true // Incluir datos del usuario propietario
                    }
                }
            }
        });

        // Verificar si la actualización fue exitosa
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
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al marcar interés como pagado: ' + e.message, status: 500 });
    }
};

// Función para generar un reporte de intereses acumulados por empeño
export const reporteInteresesAcumulados = async (req, res) => {
    try {
        // Obtener el ID del empeño desde los parámetros de la URL
        const id_empenio = parseInt(req.params.id_empenio);

        // Verificar que el empeño existe antes de generar el reporte
        const empenioExiste = await prisma.empenio.findUnique({
            where: { id_empenio } // Buscar empeño por ID
        });

        if (!empenioExiste) {
            return res.status(404).json({
                message: 'Empeño no encontrado',
                status: 404
            });
        }

        // Obtener todos los intereses del empeño ordenados por mes
        const intereses = await prisma.interes.findMany({
            where: { empenio: id_empenio }, // Filtrar por empeño específico
            orderBy: { mes: 'asc' } // Ordenar por mes ascendente
        });

        // Calcular totales acumulados
        const acumulado = intereses.reduce((total, interes) => total + parseFloat(interes.valor), 0); // Suma total de todos los intereses
        const pendientes = intereses.filter(i => i.estado === 'pendiente').reduce((total, interes) => total + parseFloat(interes.valor), 0); // Suma de intereses pendientes
        const pagados = intereses.filter(i => i.estado === 'pagado').reduce((total, interes) => total + parseFloat(interes.valor), 0); // Suma de intereses pagados

        // Responder con el reporte de intereses acumulados
        res.status(200).json({
            data: {
                empenio: id_empenio, // ID del empeño reportado
                intereses, // Lista completa de intereses
                acumulado: acumulado.toFixed(2), // Total acumulado formateado
                pendientes: pendientes.toFixed(2), // Total pendiente formateado
                pagados: pagados.toFixed(2) // Total pagado formateado
            },
            status: 200
        });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al generar reporte de intereses acumulados: ' + e.message, status: 500 });
    }
};

// Función para obtener el historial de intereses de un cliente específico (usuario)
export const historialInteresesPorCliente = async (req, res) => {
    try {
        // Obtener el ID del usuario desde los parámetros de la URL
        const id_usuario = parseInt(req.params.id_usuario);

        // Verificar que el usuario existe antes de buscar su historial
        const usuarioExiste = await prisma.usuario.findUnique({
            where: { id_usuario } // Buscar usuario por ID
        });

        if (!usuarioExiste) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
                status: 404
            });
        }

        // Obtener todos los intereses asociados a empeños del usuario especificado
        const intereses = await prisma.interes.findMany({
            where: {
                empenioRel: { // Filtrar por empeños del usuario
                    usuario: id_usuario // ID del usuario propietario
                }
            },
            include: {
                empenioRel: { // Incluir datos del empeño
                    include: {
                        usuarioRel: true // Incluir datos del usuario (redundante pero completo)
                    }
                }
            },
            orderBy: [
                { fecha_empenio: 'desc' }, // Primero por fecha más reciente
                { mes: 'asc' } // Luego por mes ascendente
            ]
        });

        // Responder con el historial de intereses del cliente
        res.status(200).json({ data: intereses, status: 200 });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al obtener historial de intereses por cliente: ' + e.message, status: 500 });
    }
};

// Función para obtener el historial de intereses de todos los empeños en un mes específico
export const historialInteresesPorMes = async (req, res) => {
    try {
        // Extraer mes y año desde los parámetros de la URL
        const { mes, anio } = req.params;
        const mesInt = parseInt(mes);
        const anioInt = parseInt(anio);

        // Validar que el mes esté en el rango correcto (1-12)
        if (mesInt < 1 || mesInt > 12) {
            return res.status(400).json({
                message: 'Mes inválido (1-12)',
                status: 400
            });
        }

        // Obtener todos los intereses cuya fecha esté dentro del mes especificado
        const intereses = await prisma.interes.findMany({
            where: {
                fecha_empenio: {
                    gte: new Date(anioInt, mesInt - 1, 1), // Desde el primer día del mes
                    lt: new Date(anioInt, mesInt, 1) // Hasta el primer día del mes siguiente
                }
            },
            include: {
                empenioRel: { // Incluir datos del empeño
                    include: {
                        usuarioRel: true // Incluir datos del usuario propietario
                    }
                }
            },
            orderBy: { fecha_empenio: 'asc' } // Ordenar por fecha ascendente
        });

        // Calcular el total acumulado de intereses para el mes
        const acumulado = intereses.reduce((total, interes) => total + parseFloat(interes.valor), 0);

        // Responder con el historial de intereses del mes
        res.status(200).json({
            data: {
                mes: mesInt, // Mes consultado
                anio: anioInt, // Año consultado
                intereses, // Lista de intereses del mes
                acumulado: acumulado.toFixed(2) // Total acumulado formateado
            },
            status: 200
        });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al obtener historial de intereses por mes: ' + e.message, status: 500 });
    }
};