const express = require('express');
const { getUserByToken } = require('../services/userDataService');
const { getRecipes, getRecipeById } = require('../services/recipeDataService');
const { getFavoriteRecipeIds, addFavorite, removeFavorite } = require('../services/favoritesDataService');

const router = express.Router();

const extractBearerToken = (req) => {
  const header = String(req.headers.authorization || '').trim();
  if (!header.toLowerCase().startsWith('bearer ')) return '';
  return header.slice(7).trim();
};

const requireUser = async (req, res) => {
  const token = extractBearerToken(req);
  const user = await getUserByToken(token);
  if (!user) {
    res.status(401).json({ message: 'Потрібна авторизація' });
    return null;
  }
  return user;
};

router.get('/', async (req, res, next) => {
  try {
    const user = await requireUser(req, res);
    if (!user) return;

    const ids = await getFavoriteRecipeIds(user.id);
    if (!ids.length) {
      return res.json({ results: [] });
    }

    const all = await getRecipes({ number: 10000, offset: 0, sortBy: 'name', sortDirection: 'asc' });
    const idSet = new Set(ids.map(Number));
    const results = all.results.filter((item) => idSet.has(Number(item.id)));
    return res.json({ results });
  } catch (error) {
    return next(error);
  }
});

router.get('/ids', async (req, res, next) => {
  try {
    const user = await requireUser(req, res);
    if (!user) return;

    return res.json({ ids: await getFavoriteRecipeIds(user.id) });
  } catch (error) {
    return next(error);
  }
});

router.post('/:id', async (req, res, next) => {
  try {
    const user = await requireUser(req, res);
    if (!user) return;

    await getRecipeById(req.params.id);
    await addFavorite(user.id, req.params.id);
    return res.status(201).json({ success: true });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const user = await requireUser(req, res);
    if (!user) return;

    await removeFavorite(user.id, req.params.id);
    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
