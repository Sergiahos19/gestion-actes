CREATE DATABASE IF NOT EXISTS gestion_actes
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE gestion_actes;

CREATE TABLE IF NOT EXISTS demandes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    npi CHAR(10) NOT NULL,
    type_acte ENUM(
        'acte_naissance',
        'casier_judiciaire',
        'certificat_residence'
    ) NOT NULL,
    nombre_copies TINYINT UNSIGNED NOT NULL,
    statut ENUM(
        'deposee',
        'en_cours',
        'validee',
        'rejetee'
    ) NOT NULL DEFAULT 'deposee',
    motif_rejet TEXT DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_demandes_npi_date (npi, created_at),
    INDEX idx_demandes_npi_statut (npi, statut)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;