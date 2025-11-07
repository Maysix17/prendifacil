import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs'; // Librería para hashear contraseñas
import jwt from 'jsonwebtoken'; // Librería para generar tokens JWT

// Inicializar cliente de Prisma para interactuar con la base de datos
const prisma = new PrismaClient();

// Función para registrar un nuevo usuario en el sistema
export const registrarUsuario = async (req, res) => {
    try {
        // Extraer datos del cuerpo de la solicitud
        const { identificacion, nombres, direccion, telefono, password } = req.body;

        // Verificar que no exista ya un usuario con la misma identificación
        const usuarioExistente = await prisma.usuario.findFirst({
            where: {
                OR: [
                    { identificacion: identificacion } // Validar identificación única
                ]
            }
        });

        if (usuarioExistente) {
            return res.status(400).json({
                message: 'Ya existe un usuario con esta identificación',
                status: 400
            });
        }

        // Hashear la contraseña antes de almacenarla en la base de datos
        const saltRounds = 10; // Número de rondas de sal para el hash
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Crear el nuevo usuario en la base de datos
        const usuario = await prisma.usuario.create({
            data: {
                identificacion, // Identificación única del usuario
                nombres, // Nombres completos
                direccion, // Dirección de residencia
                telefono, // Número de teléfono
                password: hashedPassword // Contraseña hasheada
            }
        });

        // Verificar si el usuario se creó correctamente y responder
        if (usuario) {
            // Excluir la contraseña de la respuesta por seguridad
            const { password: _, ...usuarioSinPassword } = usuario;
            res.status(200).json({ message: 'Se registró el usuario con éxito', status: 200, data: usuarioSinPassword });
        } else {
            res.status(404).json({ message: 'No se registró el usuario', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al realizar el registro: ' + e.message, status: 500 });
        console.log("Error " + e); // Log para debugging
    }
};

// Función para actualizar los datos de un usuario existente
export const actualizarUsuario = async (req, res) => {
    try {
        // Extraer datos del cuerpo de la solicitud (ahora incluye contraseña opcional)
        const { identificacion, nombres, direccion, telefono, password } = req.body;
        // Obtener ID del usuario desde los parámetros de la URL
        const id_usuario = parseInt(req.params.id_usuario);

        // Validar que no exista otro usuario con la misma identificación (excluyendo el actual)
        const usuarioExistente = await prisma.usuario.findFirst({
            where: {
                AND: [
                    { identificacion: identificacion }, // Identificación a verificar
                    { id_usuario: { not: id_usuario } } // Excluir el usuario actual
                ]
            }
        });

        if (usuarioExistente) {
            return res.status(400).json({
                message: 'Ya existe otro usuario con esta identificación',
                status: 400
            });
        }

        // Preparar datos para actualizar
        const datosActualizar = {
            identificacion, // Actualizar identificación
            nombres, // Actualizar nombres
            direccion, // Actualizar dirección
            telefono // Actualizar teléfono
        };

        // Si se proporciona una nueva contraseña, hashearla
        if (password && password.trim() !== '') {
            const saltRounds = 10; // Número de rondas de sal para el hash
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            datosActualizar.password = hashedPassword; // Agregar contraseña hasheada
        }

        // Actualizar el usuario en la base de datos
        const usuario = await prisma.usuario.update({
            where: { id_usuario }, // Identificar el usuario a actualizar
            data: datosActualizar
        });

        // Verificar si la actualización fue exitosa
        if (usuario) {
            // Excluir la contraseña de la respuesta por seguridad
            const { password: _, ...usuarioSinPassword } = usuario;
            res.status(200).json({ message: 'Se actualizó el usuario', status: 200, data: usuarioSinPassword });
        } else {
            res.status(404).json({ message: 'No se actualizó el usuario', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al realizar la actualización ' + e.message, status: 500 });
    }
};

// Función para listar usuarios con opción de búsqueda por término
export const listarUsuarios = async (req, res) => {
    try {
        // Obtener término de búsqueda desde los parámetros de la URL
        const { termino } = req.params; // Para búsqueda por parámetro en URL

        // Inicializar condición de búsqueda vacía
        let where = {};

        // Si hay un término de búsqueda, filtrar por nombres o identificación
        if (termino) {
            where = {
                OR: [
                    { nombres: { contains: termino } }, // Buscar en nombres
                    { identificacion: { contains: termino } } // Buscar en identificación
                ]
            };
        }

        // Obtener usuarios de la base de datos con filtros aplicados
        const usuarios = await prisma.usuario.findMany({
            where, // Aplicar filtros de búsqueda si existen
            orderBy: { id_usuario: 'desc' } // Ordenar por ID descendente (más recientes primero)
        });
        // Responder con la lista de usuarios
        res.status(200).json({ data: usuarios, status: 200 });
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al listar usuarios: ' + e.message, status: 500 });
    }
};

// Función para obtener un usuario específico por su ID
export const obtenerUsuario = async (req, res) => {
    try {
        // Obtener el ID del usuario desde los parámetros de la URL
        const id_usuario = parseInt(req.params.id_usuario);
        // Buscar el usuario en la base de datos por ID único
        const usuario = await prisma.usuario.findUnique({
            where: { id_usuario } // Buscar por ID único
        });

        // Verificar si el usuario existe y responder apropiadamente
        if (usuario) {
            res.status(200).json({ data: usuario, status: 200 });
        } else {
            res.status(404).json({ message: 'Usuario no encontrado', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos
        res.status(500).json({ message: 'Error al obtener usuario: ' + e.message, status: 500 });
    }
};

// Función para eliminar un usuario del sistema
export const eliminarUsuario = async (req, res) => {
    try {
        // Obtener el ID del usuario desde los parámetros de la URL
        const id_usuario = parseInt(req.params.id_usuario);

        // Verificar si el usuario tiene empeños asociados
        const usuarioConEmpenios = await prisma.usuario.findUnique({
            where: { id_usuario },
            include: {
                empenios: {
                    select: { id_empenio: true }
                }
            }
        });

        if (!usuarioConEmpenios) {
            return res.status(404).json({ message: 'Usuario no encontrado', status: 404 });
        }

        // Si tiene empeños asociados, no permitir eliminación
        if (usuarioConEmpenios.empenios && usuarioConEmpenios.empenios.length > 0) {
            return res.status(400).json({
                message: 'No se puede eliminar el usuario porque tiene empeños asociados. Primero debe eliminar o transferir los empeños.',
                status: 400
            });
        }

        // Eliminar el usuario de la base de datos
        const usuario = await prisma.usuario.delete({
            where: { id_usuario } // Identificar el usuario a eliminar
        });

        // Verificar si la eliminación fue exitosa
        if (usuario) {
            res.status(200).json({ message: 'Usuario eliminado con éxito', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo eliminar el usuario', status: 404 });
        }
    } catch (e) {
        // Manejar errores de base de datos (ej: restricciones de clave foránea)
        res.status(500).json({ message: 'Error al eliminar usuario: ' + e.message, status: 500 });
    }
};

// Función para autenticar a un usuario mediante identificación y contraseña
export const loginUsuario = async (req, res) => {
    try {
        // Extraer credenciales del cuerpo de la solicitud
        const { identificacion, password } = req.body;

        // Buscar usuario en la base de datos por su identificación única
        const usuario = await prisma.usuario.findUnique({
            where: { identificacion } // Buscar por identificación
        });

        // Si no existe el usuario, retornar error de credenciales inválidas
        if (!usuario) {
            return res.status(401).json({
                message: 'Credenciales inválidas',
                status: 401
            });
        }

        // Verificar que la contraseña proporcionada coincida con la hasheada en BD
        const passwordValida = await bcrypt.compare(password, usuario.password);

        // Si la contraseña no es válida, retornar error
        if (!passwordValida) {
            return res.status(401).json({
                message: 'Credenciales inválidas',
                status: 401
            });
        }

        // Generar token JWT para autenticación en futuras requests
        const token = jwt.sign(
            { id_usuario: usuario.id_usuario, identificacion: usuario.identificacion }, // Payload del token
            process.env.JWT_SECRET, // Clave secreta desde variables de entorno
            { expiresIn: '24h' } // Token válido por 24 horas
        );

        // Responder con éxito incluyendo datos del usuario y token
        res.status(200).json({
            message: 'Login exitoso',
            status: 200,
            data: {
                usuario: {
                    id_usuario: usuario.id_usuario,
                    identificacion: usuario.identificacion, // Corregido: era "identacion"
                    nombres: usuario.nombres
                },
                token // Token JWT para autenticación
            }
        });
    } catch (e) {
        // Manejar errores de base de datos o de generación de token
        res.status(500).json({ message: 'Error al iniciar sesión: ' + e.message, status: 500 });
    }
};
