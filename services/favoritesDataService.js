const { query, execute } = require('./db');

const getFavoriteRecipeIds = async (userId) => {
  const safeUserId = Number(userId);
  if (!Number.isFinite(safeUserId)) return [];

  const rows = await query('SELECT recipe_id FROM favorites WHERE user_id = ? ORDER BY created_at DESC', [safeUserId]);
  return rows.map((item) => Number(item.recipe_id)).filter((id) => Number.isFinite(id));
};

const addFavorite = async (userId, recipeId) => {
  const safeUserId = Number(userId);
  const safeRecipeId = Number(recipeId);
  if (!Number.isFinite(safeUserId) || !Number.isFinite(safeRecipeId)) return;

  await execute(
    `INSERT INTO favorites (user_id, recipe_id, created_at)
     VALUES (?, ?, NOW())
     ON DUPLICATE KEY UPDATE created_at = created_at`,
    [safeUserId, safeRecipeId]
  );
};

const removeFavorite = async (userId, recipeId) => {
  const safeUserId = Number(userId);
  const safeRecipeId = Number(recipeId);
  if (!Number.isFinite(safeUserId) || !Number.isFinite(safeRecipeId)) return;

  await execute('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?', [safeUserId, safeRecipeId]);
};

const removeFavoritesByUser = async (userId) => {
  const safeUserId = Number(userId);
  if (!Number.isFinite(safeUserId)) return;

  await execute('DELETE FROM favorites WHERE user_id = ?', [safeUserId]);
};

const removeFavoritesByRecipeIds = async (recipeIds = []) => {
  const ids = (Array.isArray(recipeIds) ? recipeIds : [])
    .map((id) => Number(id))
    .filter((id) => Number.isFinite(id));

  if (!ids.length) return;

  const placeholders = ids.map(() => '?').join(', ');
  await execute(`DELETE FROM favorites WHERE recipe_id IN (${placeholders})`, ids);
};

module.exports = {
  getFavoriteRecipeIds,
  addFavorite,
  removeFavorite,
  removeFavoritesByUser,
  removeFavoritesByRecipeIds
};
