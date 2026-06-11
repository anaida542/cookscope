const { query, execute } = require('./db');

const clampRating = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  const rounded = Math.round(num);
  if (rounded < 1 || rounded > 5) return null;
  return rounded;
};

const buildAggregateMap = async () => {
  const rows = await query(
    `SELECT recipe_id,
            SUM(value) AS sum_value,
            COUNT(*) AS count_value,
            SUM(CASE WHEN value >= 4 THEN 1 ELSE 0 END) AS positive_count
     FROM ratings
     GROUP BY recipe_id`
  );

  const grouped = new Map();
  rows.forEach((item) => {
    const recipeId = Number(item.recipe_id);
    if (!Number.isFinite(recipeId)) return;

    grouped.set(recipeId, {
      sum: Number(item.sum_value) || 0,
      count: Number(item.count_value) || 0,
      positiveCount: Number(item.positive_count) || 0
    });
  });

  return grouped;
};

const setUserRating = async (recipeId, userId, value) => {
  const safeRecipeId = Number(recipeId);
  const safeUserId = Number(userId);
  const safeValue = clampRating(value);

  if (!Number.isFinite(safeRecipeId) || safeRecipeId <= 0) {
    const error = new Error('Некоректний id рецепта');
    error.statusCode = 400;
    throw error;
  }

  if (!Number.isFinite(safeUserId) || safeUserId <= 0) {
    const error = new Error('Некоректний id користувача');
    error.statusCode = 400;
    throw error;
  }

  if (!safeValue) {
    const error = new Error('Оцінка має бути від 1 до 5');
    error.statusCode = 400;
    throw error;
  }

  await execute(
    `INSERT INTO ratings (recipe_id, user_id, value, updated_at)
     VALUES (?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE
       value = VALUES(value),
       updated_at = VALUES(updated_at)`,
    [safeRecipeId, safeUserId, safeValue]
  );
};

const clearUserRating = async (recipeId, userId) => {
  const safeRecipeId = Number(recipeId);
  const safeUserId = Number(userId);
  if (!Number.isFinite(safeRecipeId) || !Number.isFinite(safeUserId)) return;

  await execute('DELETE FROM ratings WHERE recipe_id = ? AND user_id = ?', [safeRecipeId, safeUserId]);
};

const getRatingsStatsMap = async () => {
  const grouped = await buildAggregateMap();

  const stats = new Map();
  grouped.forEach((entry, recipeId) => {
    const rating = Math.round((entry.sum / entry.count) * 10) / 10;
    stats.set(recipeId, { rating, ratingCount: entry.count });
  });

  return stats;
};

const getRatingsPopularityMap = async () => {
  const grouped = await buildAggregateMap();

  const popularity = new Map();
  grouped.forEach((entry, recipeId) => {
    popularity.set(recipeId, {
      positiveCount: entry.positiveCount,
      ratingCount: entry.count,
      averageRating: Math.round((entry.sum / entry.count) * 10) / 10
    });
  });

  return popularity;
};

const getUserRating = async (recipeId, userId) => {
  const safeRecipeId = Number(recipeId);
  const safeUserId = Number(userId);
  if (!Number.isFinite(safeRecipeId) || !Number.isFinite(safeUserId)) return null;

  const rows = await query(
    'SELECT value FROM ratings WHERE recipe_id = ? AND user_id = ? LIMIT 1',
    [safeRecipeId, safeUserId]
  );
  return rows.length ? Number(rows[0].value) : null;
};

const getRecipeRatingStats = async (recipeId) => {
  const safeRecipeId = Number(recipeId);
  if (!Number.isFinite(safeRecipeId)) return { rating: 0, ratingCount: 0 };

  const rows = await query(
    'SELECT COUNT(*) AS rating_count, AVG(value) AS rating_avg FROM ratings WHERE recipe_id = ?',
    [safeRecipeId]
  );

  const ratingCount = Number(rows[0]?.rating_count) || 0;
  const rating = ratingCount ? Math.round((Number(rows[0]?.rating_avg) || 0) * 10) / 10 : 0;
  return { rating, ratingCount };
};

const getMaxRatedRecipeId = async () => {
  const rows = await query('SELECT MAX(recipe_id) AS max_id FROM ratings');
  return Number(rows[0]?.max_id) || 0;
};

const removeRatingsByUser = async (userId) => {
  const safeUserId = Number(userId);
  if (!Number.isFinite(safeUserId)) return;

  await execute('DELETE FROM ratings WHERE user_id = ?', [safeUserId]);
};

const removeRatingsByRecipeIds = async (recipeIds = []) => {
  const ids = (Array.isArray(recipeIds) ? recipeIds : [])
    .map((id) => Number(id))
    .filter((id) => Number.isFinite(id));

  if (!ids.length) return;

  const placeholders = ids.map(() => '?').join(', ');
  await execute(`DELETE FROM ratings WHERE recipe_id IN (${placeholders})`, ids);
};

module.exports = {
  setUserRating,
  clearUserRating,
  getRatingsStatsMap,
  getRatingsPopularityMap,
  getUserRating,
  getRecipeRatingStats,
  getMaxRatedRecipeId,
  removeRatingsByUser,
  removeRatingsByRecipeIds
};
