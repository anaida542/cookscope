const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {
  registerUser,
  loginUser,
  getUserByToken,
  updateUserProfile,
  verifyUserPasswordByToken,
  deleteUserByToken
} = require('../services/userDataService');
const { deleteUserRecipesByAuthor } = require('../services/recipeDataService');
const { removeFavoritesByUser, removeFavoritesByRecipeIds } = require('../services/favoritesDataService');
const { removeUserRelations } = require('../services/followsDataService');
const { removeRatingsByUser, removeRatingsByRecipeIds } = require('../services/ratingDataService');

const router = express.Router();
const PROFILE_UPLOADS_DIR = path.join(__dirname, '..', 'public', 'images', 'profile');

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
  if (!fs.existsSync(PROFILE_UPLOADS_DIR)) {
    fs.mkdirSync(PROFILE_UPLOADS_DIR, { recursive: true });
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

router.post('/register', async (req, res, next) => {
  try {
    const payload = await registerUser(req.body?.email, req.body?.password, req.body?.displayName);
    res.status(201).json(payload);
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const payload = await loginUser(req.body?.email, req.body?.password);
    res.json(payload);
  } catch (error) {
    next(error);
  }
});

router.patch('/profile', async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    const user = await updateUserProfile(token, req.body || {});
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
});

router.delete('/profile', async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    const user = await getUserByToken(token);
    if (!user) {
      return res.status(401).json({ message: 'Потрібна авторизація' });
    }

    const password = String(req.body?.password || '');
    if (!password) {
      return res.status(400).json({ message: 'Введіть пароль для підтвердження видалення профілю' });
    }

    if (!(await verifyUserPasswordByToken(token, password))) {
      return res.status(401).json({ message: 'Невірний пароль' });
    }

    const userId = Number(user.id);

    const removedRecipes = await deleteUserRecipesByAuthor(userId);
    const deletedRecipeIds = Array.isArray(removedRecipes?.deletedRecipeIds) ? removedRecipes.deletedRecipeIds : [];

    await removeFavoritesByUser(userId);
    await removeUserRelations(userId);
    await removeRatingsByUser(userId);

    if (deletedRecipeIds.length) {
      await removeFavoritesByRecipeIds(deletedRecipeIds);
      await removeRatingsByRecipeIds(deletedRecipeIds);
    }

    await deleteUserByToken(token);

    return res.json({
      success: true,
      deletedRecipeCount: deletedRecipeIds.length
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/upload-profile-image', async (req, res, next) => {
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
    const fileName = `profile-${safeUserId}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${parsed.ext}`;
    const filePath = path.join(PROFILE_UPLOADS_DIR, fileName);
    const fileBuffer = Buffer.from(parsed.base64, 'base64');

    if (fileBuffer.length > 5 * 1024 * 1024) {
      const error = new Error('Зображення занадто велике (макс. 5MB)');
      error.statusCode = 400;
      throw error;
    }

    fs.writeFileSync(filePath, fileBuffer);
    return res.status(201).json({ image: `/images/profile/${fileName}` });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    const user = await getUserByToken(token);
    if (!user) {
      return res.status(401).json({ message: 'Потрібна авторизація' });
    }

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName || '',
        profileImage: user.profileImage || '',
        hideFavorites: Boolean(user.hideFavorites),
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
