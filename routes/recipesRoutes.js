const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {
  getRecipes,
  searchRecipes,
  getIngredientOptions,
  getRecipeById,
  getRecommendations,
  getUserRecipes,
  createUserRecipe,
  updateUserRecipe,
  deleteUserRecipe
} = require('../services/recipeDataService');
const { getUserByToken } = require('../services/userDataService');
const {
  setUserRating,
  clearUserRating,
  getUserRating,
  getRecipeRatingStats,
  removeRatingsByRecipeIds
} = require('../services/ratingDataService');

const router = express.Router();
const USER_UPLOADS_DIR = path.join(__dirname, '..', 'public', 'images', 'user-recipes');

const extractBearerToken = (req) => {
  const header = String(req.headers.authorization || '').trim();
  if (!header.toLowerCase().startsWith('bearer ')) return '';
  return header.slice(7).trim();
};

const requireUser = async (req, res) => {
  const token = extractBearerToken(req);
  const user = await getUserByToken(token);
  if (!user) {
    res.status(401).json({ message: 'Потрібна реєстрація/авторизація' });
    return null;
  }
  return user;
};

const ensureUploadsDir = () => {
  if (!fs.existsSync(USER_UPLOADS_DIR)) {
    fs.mkdirSync(USER_UPLOADS_DIR, { recursive: true });
  }
};

const parseImageDataUrl = (dataUrl) => {
  const source = String(dataUrl || '').trim();
  const match = source.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) return null;

  const mime = match[1].toLowerCase();
  const base64 = match[2];
  const extByMime = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif'
  };
  const ext = extByMime[mime] || 'jpg';
  return { base64, ext };
};

router.get('/', async (req, res, next) => {
  try {
    const recipes = await getRecipes(req.query);
    res.json(recipes);
  } catch (error) {
    next(error);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const recipes = await searchRecipes(req.query);
    res.json(recipes);
  } catch (error) {
    next(error);
  }
});

router.get('/recommendations/:id', async (req, res, next) => {
  try {
    const recommendations = await getRecommendations(req.params.id, req.query.number);
    res.json({ results: recommendations });
  } catch (error) {
    next(error);
  }
});

router.get('/meta/ingredients', async (_req, res, next) => {
  try {
    const ingredients = await getIngredientOptions();
    res.json({ results: ingredients });
  } catch (error) {
    next(error);
  }
});

router.post('/user', async (req, res, next) => {
  try {
    const user = await requireUser(req, res);
    if (!user) return;

    const recipe = await createUserRecipe(user, req.body);
    return res.status(201).json({ recipe });
  } catch (error) {
    return next(error);
  }
});

router.get('/user/mine', async (req, res, next) => {
  try {
    const user = await requireUser(req, res);
    if (!user) return;

    const results = await getUserRecipes(user.id);
    return res.json({ results });
  } catch (error) {
    return next(error);
  }
});

router.patch('/user/:id', async (req, res, next) => {
  try {
    const user = await requireUser(req, res);
    if (!user) return;

    const recipe = await updateUserRecipe(user, req.params.id, req.body);
    return res.json({ recipe });
  } catch (error) {
    return next(error);
  }
});

router.delete('/user/:id', async (req, res, next) => {
  try {
    const user = await requireUser(req, res);
    if (!user) return;

    const result = await deleteUserRecipe(user, req.params.id);
    await removeRatingsByRecipeIds([result?.id]);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
});

router.post('/user/upload-image', async (req, res, next) => {
  try {
    const user = await requireUser(req, res);
    if (!user) return;

    const parsed = parseImageDataUrl(req.body?.dataUrl);
    if (!parsed) {
      const error = new Error('Непідтримуваний формат зображення');
      error.statusCode = 400;
      throw error;
    }

    ensureUploadsDir();

    const safeUserId = Number(user.id) || 'guest';
    const fileName = `user-${safeUserId}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${parsed.ext}`;
    const filePath = path.join(USER_UPLOADS_DIR, fileName);
    const fileBuffer = Buffer.from(parsed.base64, 'base64');

    if (fileBuffer.length > 5 * 1024 * 1024) {
      const error = new Error('Зображення занадто велике (макс. 5MB)');
      error.statusCode = 400;
      throw error;
    }

    fs.writeFileSync(filePath, fileBuffer);
    return res.status(201).json({ image: `/images/user-recipes/${fileName}` });
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/rating', async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    const user = await getUserByToken(token);
    if (!user) {
      return res.status(401).json({ message: 'Потрібна реєстрація/авторизація' });
    }

    await setUserRating(req.params.id, user.id, req.body?.value);
    const stats = await getRecipeRatingStats(req.params.id);
    const myRating = await getUserRating(req.params.id, user.id);

    return res.json({
      recipeId: Number(req.params.id),
      rating: stats.rating,
      ratingCount: stats.ratingCount,
      myRating
    });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id/rating', async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    const user = await getUserByToken(token);
    if (!user) {
      return res.status(401).json({ message: 'Потрібна реєстрація/авторизація' });
    }

    await clearUserRating(req.params.id, user.id);
    const stats = await getRecipeRatingStats(req.params.id);

    return res.json({
      recipeId: Number(req.params.id),
      rating: stats.rating,
      ratingCount: stats.ratingCount,
      myRating: null
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id/rating/my', async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    const user = await getUserByToken(token);
    if (!user) {
      return res.status(401).json({ message: 'Потрібна реєстрація/авторизація' });
    }

    return res.json({
      myRating: await getUserRating(req.params.id, user.id)
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const recipe = await getRecipeById(req.params.id);
    res.json(recipe);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
