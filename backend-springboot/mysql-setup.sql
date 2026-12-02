-- Exécuter ce script dans MySQL Workbench, phpMyAdmin ou terminal mysql :
CREATE DATABASE IF NOT EXISTS master_admission_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Optionnel : créer un utilisateur dédié au projet
-- CREATE USER IF NOT EXISTS 'master_app'@'localhost' IDENTIFIED BY 'MasterDB2026!';
-- GRANT ALL PRIVILEGES ON master_admission_db.* TO 'master_app'@'localhost';
-- FLUSH PRIVILEGES;

USE master_admission_db;
-- Les tables (app_users, master_programs, candidate_applications) sont générées
-- automatiquement par Hibernate (spring.jpa.hibernate.ddl-auto=update) au premier démarrage.
