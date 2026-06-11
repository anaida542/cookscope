const express = require('express');
const { getUserByToken, getPublicUserById, searchPublicUsers } = require('../services/userDataService');
const { getUserRecipes, getRecipeById } = require('../services/recipeDataService');
const { getFavoriteRecipeIds } = require('../services/favoritesDataService');
const {
  isFollowing,
  followUser,
  unfollowUser,
  getFollowersCount,
  getFollowingCount,
  getFollowerUserIds,
  getFollowingUserIds
} = require('../services/followsDataService');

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

const getAuthorizedUser = async (req) => {
  const token = extractBearerToken(req);
  return getUserByToken(token);
};

router.get('/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const perPageRaw = Number(req.query.perPage ?? req.query.limit);
    const perPage = Number.isFinite(perPageRaw) ? Math.max(1, Math.min(50, perPageRaw)) : 12;
    const pageRaw = Number(req.query.page);
    const requestedPage = Number.isFinite(pageRaw) ? Math.max(1, Math.floor(pageRaw)) : 1;

    const currentUser = await getAuthorizedUser(req);
    const filtered = (await searchPublicUsers(q, null)).filter((item) => Number(item.id) !== Number(currentUser?.id));

    const totalResults = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalResults / perPage));
    const page = Math.min(requestedPage, totalPages);
    const offset = (page - 1) * perPage;
    const pageItems = filtered.slice(offset, offset + perPage);

    const enriched = await Promise.all(
      pageItems.map(async (item) => ({
        ...item,
        followersCount: await getFollowersCount(item.id),
        followingCount: await getFollowingCount(item.id),
        isFollowing: currentUser ? await isFollowing(currentUser.id, item.id) : false
      }))
    );

    return res.json({
      results: enriched,
      totalResults,
      page,
      perPage,
      totalPages
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const targetUser = await getPublicUserById(req.params.id);
    if (!targetUser) {
      const error = new Error('Користувача не знайдено');
      error.statusCode = 404;
      throw error;
    }

    const currentUser = await getAuthorizedUser(req);
    const isSelf = currentUser ? Number(currentUser.id) === Number(targetUser.id) : false;
    const recipes = await getUserRecipes(targetUser.id);
    const canViewFavorites = isSelf || !Boolean(targetUser.hideFavorites);
    const favorites = [];

    if (canViewFavorites) {
      const favoriteIds = await getFavoriteRecipeIds(targetUser.id);
      for (const id of favoriteIds) {
        try {
          favorites.push(await getRecipeById(id));
        } catch {
          // ignore missing favorite recipes
        }
      }
    }

    return res.json({
      user: targetUser,
      followersCount: await getFollowersCount(targetUser.id),
      followingCount: await getFollowingCount(targetUser.id),
      isFollowing: currentUser ? await isFollowing(currentUser.id, targetUser.id) : false,
      isSelf,
      canViewFavorites,
      recipes,
      favorites
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id/followers', async (req, res, next) => {
  try {
    const targetUser = await getPublicUserById(req.params.id);
    if (!targetUser) {
      const error = new Error('Користувача не знайдено');
      error.statusCode = 404;
      throw error;
    }

    const currentUser = await getAuthorizedUser(req);
    const followerIds = await getFollowerUserIds(targetUser.id);

    const users = await Promise.all(followerIds.map((id) => getPublicUserById(id)));
    const results = await Promise.all(
      users
        .filter(Boolean)
        .map(async (item) => ({
          ...item,
          followersCount: await getFollowersCount(item.id),
          followingCount: await getFollowingCount(item.id),
          isFollowing: currentUser ? await isFollowing(currentUser.id, item.id) : false
        }))
    );

    return res.json({ results });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id/following', async (req, res, next) => {
  try {
    const targetUser = await getPublicUserById(req.params.id);
    if (!targetUser) {
      const error = new Error('Користувача не знайдено');
      error.statusCode = 404;
      throw error;
    }

    const currentUser = await getAuthorizedUser(req);
    const followingIds = await getFollowingUserIds(targetUser.id);

    const users = await Promise.all(followingIds.map((id) => getPublicUserById(id)));
    const results = await Promise.all(
      users
        .filter(Boolean)
        .map(async (item) => ({
          ...item,
          followersCount: await getFollowersCount(item.id),
          followingCount: await getFollowingCount(item.id),
          isFollowing: currentUser ? await isFollowing(currentUser.id, item.id) : false
        }))
    );

    return res.json({ results });
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/follow', async (req, res, next) => {
  try {
    const currentUser = await requireUser(req, res);
    if (!currentUser) return;

    const targetUser = await getPublicUserById(req.params.id);
    if (!targetUser) {
      const error = new Error('Користувача не знайдено');
      error.statusCode = 404;
      throw error;
    }

    if (Number(currentUser.id) === Number(targetUser.id)) {
      const error = new Error('Не можна підписатися на самого себе');
      error.statusCode = 400;
      throw error;
    }

    await followUser(currentUser.id, targetUser.id);
    return res.status(201).json({
      success: true,
      isFollowing: true,
      followersCount: await getFollowersCount(targetUser.id),
      followingCount: await getFollowingCount(targetUser.id)
    });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id/follow', async (req, res, next) => {
  try {
    const currentUser = await requireUser(req, res);
    if (!currentUser) return;

    const targetUser = await getPublicUserById(req.params.id);
    if (!targetUser) {
      const error = new Error('Користувача не знайдено');
      error.statusCode = 404;
      throw error;
    }

    await unfollowUser(currentUser.id, targetUser.id);
    return res.json({
      success: true,
      isFollowing: false,
      followersCount: await getFollowersCount(targetUser.id),
      followingCount: await getFollowingCount(targetUser.id)
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
