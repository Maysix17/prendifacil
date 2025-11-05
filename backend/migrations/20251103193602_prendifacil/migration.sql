-- CreateTable
CREATE TABLE `Usuario` (
    `id_usuario` INTEGER NOT NULL AUTO_INCREMENT,
    `identificacion` VARCHAR(20) NOT NULL,
    `nombres` VARCHAR(100) NOT NULL,
    `direccion` VARCHAR(150) NOT NULL,
    `telefono` VARCHAR(20) NOT NULL,
    `password` VARCHAR(255) NULL,

    PRIMARY KEY (`id_usuario`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Empenio` (
    `id_empenio` INTEGER NOT NULL AUTO_INCREMENT,
    `usuario` INTEGER NOT NULL,
    `descripcion` VARCHAR(255) NOT NULL,
    `interes` DECIMAL(5, 2) NOT NULL,
    `meses` INTEGER NOT NULL,

    PRIMARY KEY (`id_empenio`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Prestamo` (
    `id_prestamo` INTEGER NOT NULL AUTO_INCREMENT,
    `empenio` INTEGER NOT NULL,
    `valor` DECIMAL(10, 2) NOT NULL,
    `fecha_prestamo` DATE NOT NULL,
    `estado` VARCHAR(20) NOT NULL,

    PRIMARY KEY (`id_prestamo`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Interes` (
    `id_interes` INTEGER NOT NULL AUTO_INCREMENT,
    `empenio` INTEGER NOT NULL,
    `mes` INTEGER NOT NULL,
    `valor` DECIMAL(10, 2) NOT NULL,
    `fecha_empenio` DATE NOT NULL,
    `estado` VARCHAR(20) NOT NULL,

    PRIMARY KEY (`id_interes`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Articulo` (
    `id_articulo` INTEGER NOT NULL AUTO_INCREMENT,
    `empenio` INTEGER NOT NULL,
    `tipo` INTEGER NOT NULL,
    `descripcion` VARCHAR(255) NOT NULL,
    `estado` ENUM('empeñado', 'retirado') NOT NULL,

    PRIMARY KEY (`id_articulo`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TipoArticulo` (
    `id_tipo_articulo` INTEGER NOT NULL AUTO_INCREMENT,
    `nombres` VARCHAR(50) NOT NULL,

    PRIMARY KEY (`id_tipo_articulo`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Empenio` ADD CONSTRAINT `Empenio_usuario_fkey` FOREIGN KEY (`usuario`) REFERENCES `Usuario`(`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Prestamo` ADD CONSTRAINT `Prestamo_empenio_fkey` FOREIGN KEY (`empenio`) REFERENCES `Empenio`(`id_empenio`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Interes` ADD CONSTRAINT `Interes_empenio_fkey` FOREIGN KEY (`empenio`) REFERENCES `Empenio`(`id_empenio`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Articulo` ADD CONSTRAINT `Articulo_empenio_fkey` FOREIGN KEY (`empenio`) REFERENCES `Empenio`(`id_empenio`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Articulo` ADD CONSTRAINT `Articulo_tipo_fkey` FOREIGN KEY (`tipo`) REFERENCES `TipoArticulo`(`id_tipo_articulo`) ON DELETE RESTRICT ON UPDATE CASCADE;
