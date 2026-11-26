CREATE DATABASE IF NOT EXISTS stillframe
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE stillframe;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY users_email_unique (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS albums (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(80) NOT NULL,
  description VARCHAR(240) NOT NULL DEFAULT '',
  color CHAR(7) NOT NULL DEFAULT '#d9aa8f',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY albums_user_created (user_id, created_at),
  CONSTRAINT albums_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS photos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  album_id BIGINT UNSIGNED NULL,
  title VARCHAR(180) NOT NULL,
  file_name VARCHAR(80) NOT NULL,
  mime_type VARCHAR(40) NOT NULL,
  file_size BIGINT UNSIGNED NOT NULL,
  is_favorite TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY photos_file_name_unique (file_name),
  KEY photos_user_created (user_id, created_at),
  KEY photos_user_favorite (user_id, is_favorite),
  KEY photos_album (album_id),
  CONSTRAINT photos_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT photos_album_fk FOREIGN KEY (album_id) REFERENCES albums (id) ON DELETE SET NULL
) ENGINE=InnoDB;
