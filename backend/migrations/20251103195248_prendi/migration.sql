/*
  Warnings:

  - A unique constraint covering the columns `[identificacion]` on the table `Usuario` will be added. If there are existing duplicate values, this will fail.
  - Made the column `password` on table `usuario` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `usuario` MODIFY `password` VARCHAR(255) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Usuario_identificacion_key` ON `Usuario`(`identificacion`);
