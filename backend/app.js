

import express from "express";
import cors from 'cors';
import usuarios from './src/routes/usuarioRoutes.js';
import empenios from './src/routes/empenioRoutes.js';
import articulos from './src/routes/articuloRoutes.js';
import tiposArticulo from './src/routes/tipoArticuloRoutes.js';
import intereses from './src/routes/interesRoutes.js';
import prestamos from './src/routes/prestamoRoutes.js';

const servidor = express();

// Middlewares
servidor.use(express.static('public'));
servidor.use(express.json());
servidor.use(express.urlencoded({ extended: false }));
servidor.use(cors());

// Rutas API
servidor.use('/usuario', usuarios);
servidor.use('/empenio', empenios);
servidor.use('/articulo', articulos);
servidor.use('/tipoarticulo', tiposArticulo);
servidor.use('/interes', intereses);
servidor.use('/prestamo', prestamos);

// Puerto de configuración
servidor.listen(3001, () => {
    console.log('Servidor corriendo en el puerto 3001');
});