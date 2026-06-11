const fs = require('fs');
const path = require('path');
const { initializeDatabase } = require('../services/dbInit');
const { execute, query, closePool } = require('../services/db');

const ROOT = path.join(__dirname, '..');

const readJson = (relativePath, fallback) => {
  const fullPath = path.join(ROOT, relativePath);
  if (!fs.existsSync(fullPath)) return fallback;
  const raw = fs.readFileSync(fullPath, 'utf8').replace(/^\uFEFF/, '');
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const toSqlDateTime = (value) => {
  const source = String(value || '').trim();
  if (!source) return null;
  const date = new Date(source);
  if (Number.isNaN(date.getTime())) return null;

  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
};

const asString = (value, fallback = '') => String(value ?? fallback).trim();

const asNumberOrNull = (value) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const asArray = (value) => (Array.isArray(value) ? value : []);

const migrateUsers = async () => {
  const store = readJson('data/users.json', { users: [] });
  const users = Array.isArray(store.users) ? store.users : [];

  for (const user of users) {
    await execute(
      `INSERT INTO users (id, email, password_hash, token, created_at, display_name, profile_image, hide_favorites)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         email = VALUES(email),
         password_hash = VALUES(password_hash),
         token = VALUES(token),
         created_at = VALUES(created_at),
         display_name = VALUES(display_name),
         profile_image = VALUES(profile_image),
         hide_favorites = VALUES(hide_favorites)`,
      [
        Number(user.id),
        asString(user.email).toLowerCase(),
        asString(user.passwordHash),
        asString(user.token) || null,
        toSqlDateTime(user.createdAt),
        asString(user.displayName),
        asString(user.profileImage),
        user.hideFavorites ? 1 : 0
      ]
    );
  }
};

const migrateRecipes = async () => {
  const baseRecipes = readJson('data/recipes_ua.json', []);
  const userStore = readJson('data/user-recipes.json', { recipes: [] });
  const userRecipes = Array.isArray(userStore.recipes) ? userStore.recipes : [];

  const recipes = [...(Array.isArray(baseRecipes) ? baseRecipes : []), ...userRecipes];

  for (const recipe of recipes) {
    const id = Number(recipe.id);
    if (!Number.isFinite(id) || id <= 0) continue;

    await execute(
      `INSERT INTO recipes (
         id, title, image, ready_in_minutes, servings, summary,
         cuisines_json, dish_types_json, diets_json, ingredients_json, instructions_json,
         video_url, source_url, popularity_score, rating_legacy, rating_count_legacy,
         created_by_user_id, created_by_email, created_by_name, created_by_profile_image,
         created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         image = VALUES(image),
         ready_in_minutes = VALUES(ready_in_minutes),
         servings = VALUES(servings),
         summary = VALUES(summary),
         cuisines_json = VALUES(cuisines_json),
         dish_types_json = VALUES(dish_types_json),
         diets_json = VALUES(diets_json),
         ingredients_json = VALUES(ingredients_json),
         instructions_json = VALUES(instructions_json),
         video_url = VALUES(video_url),
         source_url = VALUES(source_url),
         popularity_score = VALUES(popularity_score),
         rating_legacy = VALUES(rating_legacy),
         rating_count_legacy = VALUES(rating_count_legacy),
         created_by_user_id = VALUES(created_by_user_id),
         created_by_email = VALUES(created_by_email),
         created_by_name = VALUES(created_by_name),
         created_by_profile_image = VALUES(created_by_profile_image),
         created_at = VALUES(created_at),
         updated_at = VALUES(updated_at)`,
      [
        id,
        asString(recipe.title),
        asString(recipe.image),
        asNumberOrNull(recipe.readyInMinutes),
        asNumberOrNull(recipe.servings),
        asString(recipe.summary),
        JSON.stringify(asArray(recipe.cuisines)),
        JSON.stringify(asArray(recipe.dishTypes)),
        JSON.stringify(asArray(recipe.diets)),
        JSON.stringify(asArray(recipe.ingredients)),
        JSON.stringify(asArray(recipe.instructions)),
        asString(recipe.videoUrl),
        asString(recipe.sourceUrl),
        Number(recipe.popularityScore) || 0,
        Number(recipe.rating) || 0,
        Number(recipe.ratingCount) || 0,
        asNumberOrNull(recipe.createdByUserId),
        asString(recipe.createdByEmail).toLowerCase(),
        asString(recipe.createdByName),
        asString(recipe.createdByProfileImage),
        toSqlDateTime(recipe.createdAt),
        toSqlDateTime(recipe.updatedAt)
      ]
    );
  }

  const [maxRow] = await query('SELECT MAX(id) AS maxId FROM recipes');
  const nextId = Math.max(1, (Number(maxRow?.maxId) || 0) + 1);
  await query(`ALTER TABLE recipes AUTO_INCREMENT = ${nextId}`);
};

const migrateRatings = async () => {
  const store = readJson('data/recipe-ratings.json', { ratings: [] });
  const ratings = Array.isArray(store.ratings) ? store.ratings : [];

  for (const item of ratings) {
    const recipeId = Number(item.recipeId);
    const userId = Number(item.userId);
    const value = Number(item.value);
    if (!Number.isFinite(recipeId) || !Number.isFinite(userId) || !Number.isFinite(value)) continue;

    await execute(
      `INSERT INTO ratings (recipe_id, user_id, value, updated_at)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         value = VALUES(value),
         updated_at = VALUES(updated_at)`,
      [recipeId, userId, Math.max(1, Math.min(5, Math.round(value))), toSqlDateTime(item.updatedAt)]
    );
  }
};

const migrateFavorites = async () => {
  const store = readJson('data/user-favorites.json', { favorites: [] });
  const favorites = Array.isArray(store.favorites) ? store.favorites : [];

  for (const item of favorites) {
    const userId = Number(item.userId);
    const recipeId = Number(item.recipeId);
    if (!Number.isFinite(userId) || !Number.isFinite(recipeId)) continue;

    await execute(
      `INSERT INTO favorites (user_id, recipe_id, created_at)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         created_at = VALUES(created_at)`,
      [userId, recipeId, toSqlDateTime(item.createdAt)]
    );
  }
};

const migrateFollows = async () => {
  const store = readJson('data/user-follows.json', { follows: [] });
  const follows = Array.isArray(store.follows) ? store.follows : [];

  for (const item of follows) {
    const followerUserId = Number(item.followerUserId);
    const followingUserId = Number(item.followingUserId);
    if (!Number.isFinite(followerUserId) || !Number.isFinite(followingUserId)) continue;

    await execute(
      `INSERT INTO follows (follower_user_id, following_user_id, created_at)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         created_at = VALUES(created_at)`,
      [followerUserId, followingUserId, toSqlDateTime(item.createdAt)]
    );
  }
};

(async () => {
  try {
    await initializeDatabase();
    await migrateUsers();
    await migrateRecipes();
    await migrateRatings();
    await migrateFavorites();
    await migrateFollows();

    console.log('JSON -> MySQL migration completed.');
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
})();
