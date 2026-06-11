const mysql = require('mysql2/promise');
const { query } = require('./db');

const toNumber = (value, fallback) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const ensureDatabaseExists = async () => {
  const host = process.env.DB_HOST || '127.0.0.1';
  const port = toNumber(process.env.DB_PORT, 3306);
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'cookscope';

  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    charset: 'utf8mb4'
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database.replace(/`/g, '``')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await connection.end();
  }
};

const SCHEMA_QUERIES = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT NOT NULL AUTO_INCREMENT,
    email VARCHAR(191) NOT NULL,
    password_hash TEXT NOT NULL,
    token VARCHAR(255) NULL,
    created_at DATETIME NULL,
    display_name VARCHAR(255) NULL,
    profile_image TEXT NULL,
    hide_favorites TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    UNIQUE KEY uq_users_token (token)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS recipes (
    id INT NOT NULL AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    image TEXT NULL,
    ready_in_minutes INT NULL,
    servings INT NULL,
    summary TEXT NULL,
    cuisines_json JSON NULL,
    dish_types_json JSON NULL,
    diets_json JSON NULL,
    ingredients_json JSON NULL,
    instructions_json JSON NULL,
    video_url TEXT NULL,
    source_url TEXT NULL,
    popularity_score DOUBLE NOT NULL DEFAULT 0,
    rating_legacy DOUBLE NOT NULL DEFAULT 0,
    rating_count_legacy INT NOT NULL DEFAULT 0,
    created_by_user_id INT NULL,
    created_by_email VARCHAR(255) NULL,
    created_by_name VARCHAR(255) NULL,
    created_by_profile_image TEXT NULL,
    created_at DATETIME NULL,
    updated_at DATETIME NULL,
    PRIMARY KEY (id),
    KEY idx_recipes_created_by_user_id (created_by_user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS ratings (
    recipe_id INT NOT NULL,
    user_id INT NOT NULL,
    value TINYINT NOT NULL,
    updated_at DATETIME NULL,
    PRIMARY KEY (recipe_id, user_id),
    KEY idx_ratings_recipe_id (recipe_id),
    KEY idx_ratings_user_id (user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS favorites (
    user_id INT NOT NULL,
    recipe_id INT NOT NULL,
    created_at DATETIME NULL,
    PRIMARY KEY (user_id, recipe_id),
    KEY idx_favorites_recipe_id (recipe_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS follows (
    follower_user_id INT NOT NULL,
    following_user_id INT NOT NULL,
    created_at DATETIME NULL,
    PRIMARY KEY (follower_user_id, following_user_id),
    KEY idx_follows_following_user_id (following_user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

const initializeDatabase = async () => {
  await ensureDatabaseExists();

  for (const sql of SCHEMA_QUERIES) {
    await query(sql);
  }
};

module.exports = {
  initializeDatabase
};
