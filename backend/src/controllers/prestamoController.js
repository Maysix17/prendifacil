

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

        // Verificar que el empeño no tenga ya un préstamo
        const prestamoExistente = await prisma.prestamo.findFirst({
            where: { empenio: parseInt(empenio) }
        });

        if (prestamoExistente) {
            return res.status(400).json({
                message: 'El empeño ya tiene un préstamo registrado',
                status: 400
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
            // Calcular cuotas mensuales con interés simple
            // Obtener la tasa de interés del empeño y convertirla a decimal (ej: 10% -> 0.10)
            const tasaInteres = parseFloat(empenioExiste.interes) / 100; // Convertir a decimal
            // Obtener el número de meses del empeño
            const meses = empenioExiste.meses;
            // Obtener el valor del préstamo como número decimal
            const valorPrestamo = parseFloat(valor);

            // Calcular cuota mensual: dividir el capital en partes iguales + interés proporcional por mes
            // Fórmula: (capital / meses) + (capital * tasa_interés / meses)
            const cuotaMensual = (valorPrestamo / meses) + (valorPrestamo * tasaInteres / meses);

            // Array para almacenar los registros de intereses creados
            const intereses = [];
            // Crear un registro de interés para cada mes del período del empeño
            for (let mes = 1; mes <= meses; mes++) {
                // Calcular la fecha del mes correspondiente sumando meses a la fecha del préstamo
                const fechaMes = new Date(fecha_prestamo || new Date());
                fechaMes.setMonth(fechaMes.getMonth() + mes - 1);

                // Crear registro de interés en la base de datos con la cuota mensual completa
                const interes = await prisma.interes.create({
                    data: {
                        empenio: parseInt(empenio), // ID del empeño asociado
                        mes: mes, // Número del mes (1, 2, 3, etc.)
                        valor: cuotaMensual, // Valor de la cuota completa (capital + interés)
                        fecha_empenio: fechaMes, // Fecha programada para este mes
                        estado: 'pendiente' // Estado inicial del pago
                    }
                });
                // Agregar el registro creado al array de intereses
                intereses.push(interes);
            }

            res.status(200).json({
                message: `Préstamo registrado con éxito. Cuota mensual: $${cuotaMensual.toFixed(2)} por ${meses} meses`,
                status: 200,
                data: {
                    prestamo,
                    intereses,
                    cuotaMensual: cuotaMensual.toFixed(2),
                    totalPagar: (cuotaMensual * meses).toFixed(2)
                }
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

        // Obtener el préstamo actual para comparar cambios
        const prestamoActual = await prisma.prestamo.findUnique({
            where: { id_prestamo },
            include: { empenioRel: true }
        });

        if (!prestamoActual) {
            return res.status(404).json({ message: 'Préstamo no encontrado', status: 404 });
        }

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

            // Verificar que el nuevo empeño no tenga ya un préstamo (si cambió)
            if (parseInt(empenio) !== prestamoActual.empenio) {
                const prestamoExistente = await prisma.prestamo.findFirst({
                    where: { empenio: parseInt(empenio) }
                });
                if (prestamoExistente) {
                    return res.status(400).json({
                        message: 'El empeño ya tiene un préstamo registrado',
                        status: 400
                    });
                }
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
            // Si cambió el valor o el empeño, recalcular intereses
            const valorCambio = valor && parseFloat(valor) !== parseFloat(prestamoActual.valor);
            const empenioCambio = empenio && parseInt(empenio) !== prestamoActual.empenio;

            // NO recalcular intereses automáticamente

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

        // Verificar si el préstamo existe y obtener su estado
        const prestamo = await prisma.prestamo.findUnique({
            where: { id_prestamo },
            include: {
                empenioRel: {
                    include: {
                        intereses: true
                    }
                }
            }
        });

        if (!prestamo) {
            return res.status(404).json({ message: 'Préstamo no encontrado', status: 404 });
        }

        // Si el préstamo está liquidado, no permitir eliminación
        if (prestamo.estado === 'liquidado') {
            return res.status(400).json({
                message: 'No se puede eliminar el préstamo porque ya está liquidado. Los préstamos liquidados deben mantenerse por integridad financiera.',
                status: 400
            });
        }

        // Verificar si tiene intereses pagados asociados
        const tieneInteresesPagados = prestamo.empenioRel?.intereses?.some(interes => interes.estado === 'pagado');

        if (tieneInteresesPagados) {
            return res.status(400).json({
                message: 'No se puede eliminar el préstamo porque tiene intereses pagados asociados. Primero debe gestionar los intereses.',
                status: 400
            });
        }

        // Eliminar intereses asociados primero (solo si no están pagados)
        await prisma.interes.deleteMany({
            where: {
                empenio: prestamo.empenio,
                estado: { not: 'pagado' } // Solo eliminar intereses no pagados
            }
        });

        // Eliminar el préstamo
        const prestamoEliminado = await prisma.prestamo.delete({
            where: { id_prestamo }
        });

        if (prestamoEliminado) {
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

// Reporte 1: Total de préstamos activos y su valor total
export const reportePrestamosActivos = async (req, res) => {
    try {
        const prestamosActivos = await prisma.prestamo.findMany({
            where: { estado: 'activo' },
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

        const totalPrestamos = prestamosActivos.length;
        const valorTotal = prestamosActivos.reduce((total, prestamo) => total + parseFloat(prestamo.valor), 0);

        res.status(200).json({
            data: {
                totalPrestamos,
                valorTotal: valorTotal.toFixed(2),
                prestamos: prestamosActivos
            },
            status: 200
        });
    } catch (e) {
        res.status(500).json({ message: 'Error al generar reporte de préstamos activos: ' + e.message, status: 500 });
    }
};

// Reporte 2: Ingresos por intereses mensuales
export const reporteIngresosIntereses = async (req, res) => {
    try {
        const { anio, mes } = req.params;
        const anioInt = parseInt(anio);
        const mesInt = parseInt(mes);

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

        // Agrupar por día del mes
        const diasEnMes = new Date(anioInt, mesInt, 0).getDate();
        const ingresosPorDia = {};
        for (let dia = 1; dia <= diasEnMes; dia++) {
            ingresosPorDia[dia] = 0;
        }

        intereses.forEach(interes => {
            const dia = interes.fecha_empenio.getDate();
            ingresosPorDia[dia] += parseFloat(interes.valor);
        });

        const datosGrafico = Object.keys(ingresosPorDia).map(dia => ({
            dia: parseInt(dia),
            ingresos: ingresosPorDia[dia].toFixed(2)
        }));

        res.status(200).json({
            data: {
                anio: anioInt,
                mes: mesInt,
                ingresosPorDia: datosGrafico,
                totalMensual: intereses.reduce((total, interes) => total + parseFloat(interes.valor), 0).toFixed(2)
            },
            status: 200
        });
    } catch (e) {
        res.status(500).json({ message: 'Error al generar reporte de ingresos por intereses: ' + e.message, status: 500 });
    }
};

// Reporte 3: Cantidad de empeños por tipo de artículo
export const reporteEmpeniosPorTipoArticulo = async (req, res) => {
    try {
        const articulos = await prisma.articulo.findMany({
            include: {
                tipoRel: true,
                empenioRel: {
                    include: {
                        usuarioRel: true
                    }
                }
            }
        });

        // Agrupar por tipo de artículo
        const conteoPorTipo = {};
        articulos.forEach(articulo => {
            const tipo = articulo.tipoRel?.nombres || 'Sin tipo';
            if (!conteoPorTipo[tipo]) {
                conteoPorTipo[tipo] = 0;
            }
            conteoPorTipo[tipo]++;
        });

        const datosGrafico = Object.keys(conteoPorTipo).map(tipo => ({
            tipo,
            cantidad: conteoPorTipo[tipo]
        }));

        res.status(200).json({
            data: {
                totalArticulos: articulos.length,
                tipos: datosGrafico
            },
            status: 200
        });
    } catch (e) {
        res.status(500).json({ message: 'Error al generar reporte de empeños por tipo de artículo: ' + e.message, status: 500 });
    }
};

// Reporte 4: Historial de empeños por usuario
export const reporteHistorialUsuario = async (req, res) => {
    try {
        const id_usuario = parseInt(req.params.id_usuario);

        const usuario = await prisma.usuario.findUnique({
            where: { id_usuario },
            include: {
                empenios: {
                    include: {
                        prestamos: true,
                        articulos: {
                            include: {
                                tipoRel: true
                            }
                        }
                    },
                    orderBy: { id_empenio: 'desc' }
                }
            }
        });

        if (!usuario) {
            return res.status(404).json({ message: 'Usuario no encontrado', status: 404 });
        }

        const historial = usuario.empenios.map(empenio => ({
            id_empenio: empenio.id_empenio,
            descripcion: empenio.descripcion,
            interes: empenio.interes,
            meses: empenio.meses,
            fecha_empenio: empenio.id_empenio, // Usamos el ID como aproximación de fecha
            articulos: empenio.articulos.length,
            prestamo: empenio.prestamos.length > 0 ? {
                valor: empenio.prestamos[0].valor,
                estado: empenio.prestamos[0].estado,
                fecha_prestamo: empenio.prestamos[0].fecha_prestamo
            } : null
        }));

        res.status(200).json({
            data: {
                usuario: {
                    id_usuario: usuario.id_usuario,
                    nombres: usuario.nombres,
                    identificacion: usuario.identificacion
                },
                historial,
                totalEmpenios: historial.length
            },
            status: 200
        });
    } catch (e) {
        res.status(500).json({ message: 'Error al generar historial de usuario: ' + e.message, status: 500 });
    }
};