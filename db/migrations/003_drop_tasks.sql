-- Migración 003 · Retira la tabla de EJEMPLO de la plantilla.
--
-- La funcionalidad src/tasks se eliminó en H2.1. Esta migración nueva (no editamos
-- la 001) borra su tabla para que la base quede igual que el código.
DROP TABLE IF EXISTS tasks;
