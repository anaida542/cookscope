const fs = require('fs');
const path = require('path');
const { query, execute } = require('./db');
const { getRatingsStatsMap, getRatingsPopularityMap } = require('./ratingDataService');

const DEFAULT_IMAGE = '/images/placeholder-recipe.svg';

const DISH_KEYWORD_MAP = [
  { regex: /(borsch|borscht|борщ)/i, query: ['borscht', 'soup'] },
  { regex: /(vareniki|pierogi|вареник)/i, query: ['vareniki', 'dumplings'] },
  { regex: /(derun|dranik|дерун|potato pancake)/i, query: ['potato', 'pancakes'] },
  { regex: /(syrniki|сирник|cheese pancake)/i, query: ['syrniki', 'cheese', 'pancakes'] },
  { regex: /(торт|cake)/i, query: ['cake', 'dessert'] }
];

const normalizeText = (value) => String(value || '').trim().toLowerCase();
const sanitizeText = (text) => String(text || '').replace(/<[^>]*>/g, '').trim();
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const uniq = (items = []) => [...new Set(items.filter(Boolean))];

const includesToken = (source, token) => normalizeText(source).includes(normalizeText(token));

const normalizeTagToken = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^\p{L}\p{N}\s-]/gu, '');

const dishQueryByTitle = (title = '') => {
  for (const item of DISH_KEYWORD_MAP) {
    if (item.regex.test(title)) return item.query;
  }
  return [];
};

const mapCuisineToQuery = (cuisine = '') => {
  const token = normalizeTagToken(cuisine);
  if (token.includes('ukrain')) return ['ukrainian', 'food'];
  if (token.includes('ital')) return ['italian', 'food'];
  if (token.includes('french')) return ['french', 'food'];
  if (token.includes('mexic')) return ['mexican', 'food'];
  if (token.includes('american')) return ['american', 'food'];
  if (token.includes('japan')) return ['japanese', 'food'];
  if (token.includes('thai')) return ['thai', 'food'];
  if (token.includes('indian')) return ['indian', 'food'];
  if (token.includes('mediterranean')) return ['mediterranean', 'food'];
  return [];
};

const mapDishTypeToQuery = (dishType = '') => {
  const token = normalizeTagToken(dishType);
  if (token.includes('soup')) return ['soup'];
  if (token.includes('salad')) return ['salad'];
  if (token.includes('dessert')) return ['dessert'];
  if (token.includes('drink')) return ['drink'];
  if (token.includes('snack')) return ['snack'];
  if (token.includes('main course')) return ['main', 'dish'];
  if (token.includes('side dish')) return ['side', 'dish'];
  return [];
};

const buildDishImageUrl = (recipeId, title = '', cuisines = [], dishTypes = []) => {
  const titleQuery = dishQueryByTitle(String(title || '').toLowerCase());
  const cuisineQuery = cuisines.flatMap(mapCuisineToQuery);
  const typeQuery = dishTypes.flatMap(mapDishTypeToQuery);
  const fallbackQuery = ['food', 'dish', 'meal'];

  const queryTokens = uniq([...titleQuery, ...cuisineQuery, ...typeQuery, ...fallbackQuery])
    .map((item) => item.replace(/\s+/g, '-'))
    .slice(0, 6)
    .join(',');

  return `https://loremflickr.com/800/500/${queryTokens}?lock=${recipeId}`;
};

const INGREDIENT_CANONICAL_RULES = [
  { stems: ['яйц'], canonical: 'яйця' },
  { stems: ['ялович', 'говяж', 'говяд'], canonical: 'яловичина' },
  { stems: ['свин'], canonical: 'свинина' },
  { stems: ['куряч', 'курин', 'курка', 'курятин'], canonical: 'курка' },
  { stems: ['індич'], canonical: 'індичка' },
  { stems: ['риба', 'лосос', 'тунец', 'кревет', 'морепродукт'], canonical: 'риба та морепродукти' },
  { stems: ['картопл'], canonical: 'картопля' },
  { stems: ['цибул'], canonical: 'цибуля' },
  { stems: ['моркв'], canonical: 'морква' },
  { stems: ['помід', 'томат'], canonical: 'помідори' },
  { stems: ['капуст'], canonical: 'капуста' },
  { stems: ['буряк'], canonical: 'буряк' },
  { stems: ['часник'], canonical: 'часник' },
  { stems: ['гриб'], canonical: 'гриби' },
  { stems: ['рис'], canonical: 'рис' },
  { stems: ['греч'], canonical: 'гречка' },
  { stems: ['борошн'], canonical: 'борошно' },
  { stems: ['сіль'], canonical: 'сіль' },
  { stems: ['цукор', 'цукру', 'цукром', 'цукрі'], canonical: 'цукор' },
  { stems: ['молок', 'вершк', 'сметан'], canonical: 'молочні продукти' },
  { stems: ['сир', 'бринз', 'пармезан', 'чеддер', 'фета'], canonical: 'сир' },
  { stems: ['оливков', 'олія'], canonical: 'олія' },
  { stems: ['масл'], canonical: 'масло' },
  { stems: ['квасол'], canonical: 'квасоля' },
  { stems: ['нут'], canonical: 'нут' },
  { stems: ['огір'], canonical: 'огірок' },
  { stems: ['перець', 'паприк'], canonical: 'перець та паприка' },
  { stems: ['лимон', 'лайм'], canonical: 'лимон/лайм' }
];

const canonicalizeIngredient = (value) => {
  const source = normalizeText(value)
    .replace(/['"`’]/g, '')
    .replace(/[()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!source) return '';

  for (const rule of INGREDIENT_CANONICAL_RULES) {
    if (rule.stems.some((stem) => source.includes(stem))) return rule.canonical;
  }

  return source;
};

const listIncludesToken = (list, token) => {
  const t = normalizeText(token);
  return list.some((item) => normalizeText(item).includes(t));
};

const parseQueryList = (value) => {
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => String(item || '').split(','))
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const parseStringList = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object') return item;
        return null;
      })
      .filter((item) => {
        if (!item) return false;
        if (typeof item === 'string') return Boolean(item.trim());
        if (typeof item === 'object') {
          const text = String(item.text || item.title || item.name || item.original || '').trim();
          return Boolean(text);
        }
        return false;
      });
  }

  return String(value || '')
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const isYouTubeUrl = (value) => {
  const source = String(value || '').trim();
  if (!source) return false;

  try {
    const parsed = new URL(source);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    return host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be';
  } catch {
    return false;
  }
};

const parsePositiveNumber = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  return Math.round(numeric);
};

const parseJsonArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string' || !value.trim()) return [];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const normalizeIngredients = (ingredients = []) =>
  ingredients.map((item, index) => {
    if (typeof item === 'string') {
      return {
        id: index + 1,
        name: item,
        amount: null,
        unit: '',
        original: item
      };
    }

    const original = String(item?.original || item?.name || item?.text || item?.title || '').trim();
    return {
      id: Number(item?.id) || index + 1,
      name: String(item?.name || original || '').trim(),
      amount: item?.amount ?? null,
      unit: String(item?.unit || '').trim(),
      original,
      type: String(item?.type || '').trim(),
      title: String(item?.title || '').trim(),
      text: String(item?.text || '').trim()
    };
  });

const normalizeInstructions = (instructions = []) =>
  instructions
    .map((item, index) => {
      if (typeof item === 'string') {
        const text = String(item || '').trim();
        return {
          id: index + 1,
          text,
          image: ''
        };
      }

      const text = String(item?.text || item?.step || '').trim();
      const image = String(item?.image || item?.imageUrl || '').trim();

      return {
        id: Number(item?.id) || index + 1,
        text,
        image
      };
    })
    .filter((item) => item.text);

const deriveRating = (recipe) => {
  const explicitRating = Number(recipe.rating);
  if (Number.isFinite(explicitRating)) {
    return clamp(Math.round(explicitRating * 10) / 10, 1, 5);
  }

  return 0;
};

const deriveRatingCount = (recipe) => {
  const explicitCount = Number(recipe.ratingCount);
  if (Number.isFinite(explicitCount) && explicitCount >= 0) {
    return Math.round(explicitCount);
  }

  return 0;
};

const normalizeRecipe = (recipe, index) => {
  const id = Number(recipe.id) || index + 1;
  const rawImage = String(recipe.image || '').trim();
  const cuisines = Array.isArray(recipe.cuisines) ? recipe.cuisines.map(String) : [];
  const dishTypes = Array.isArray(recipe.dishTypes) ? recipe.dishTypes.map(String) : [];
  const image = rawImage || buildDishImageUrl(id, recipe.title, cuisines, dishTypes) || DEFAULT_IMAGE;

  return {
    id,
    title: String(recipe.title || '').trim(),
    image,
    readyInMinutes: Number(recipe.readyInMinutes) || null,
    servings: Number(recipe.servings) || null,
    summary: sanitizeText(recipe.summary || ''),
    cuisines,
    dishTypes,
    diets: Array.isArray(recipe.diets) ? recipe.diets.map(String) : [],
    ingredients: normalizeIngredients(Array.isArray(recipe.ingredients) ? recipe.ingredients : []),
    instructions: normalizeInstructions(Array.isArray(recipe.instructions) ? recipe.instructions : []),
    videoUrl: String(recipe.videoUrl || '').trim(),
    sourceUrl: String(recipe.sourceUrl || '').trim(),
    popularityScore: Number(recipe.popularityScore) || 0,
    rating: deriveRating(recipe),
    ratingCount: deriveRatingCount(recipe),
    createdByUserId: Number.isFinite(Number(recipe.createdByUserId)) ? Number(recipe.createdByUserId) : null,
    createdByEmail: String(recipe.createdByEmail || '').trim().toLowerCase(),
    createdByName: String(recipe.createdByName || '').trim() || 'CookScope',
    createdByProfileImage: String(recipe.createdByProfileImage || '').trim(),
    createdAt: String(recipe.createdAt || '').trim(),
    updatedAt: String(recipe.updatedAt || '').trim()
  };
};

const mapRecipeRow = (row) => {
  const userDisplayName = String(row.user_display_name || '').trim();
  const userEmail = String(row.user_email || '').trim().toLowerCase();
  const userProfileImage = String(row.user_profile_image || '').trim();

  const raw = {
    id: row.id,
    title: row.title,
    image: row.image,
    readyInMinutes: row.ready_in_minutes,
    servings: row.servings,
    summary: row.summary,
    cuisines: parseJsonArray(row.cuisines_json),
    dishTypes: parseJsonArray(row.dish_types_json),
    diets: parseJsonArray(row.diets_json),
    ingredients: parseJsonArray(row.ingredients_json),
    instructions: parseJsonArray(row.instructions_json),
    videoUrl: row.video_url,
    sourceUrl: row.source_url,
    popularityScore: row.popularity_score,
    rating: row.rating_legacy,
    ratingCount: row.rating_count_legacy,
    createdByUserId: row.created_by_user_id,
    createdByEmail: userEmail || row.created_by_email,
    createdByName: userDisplayName || row.created_by_name,
    createdByProfileImage: userProfileImage || row.created_by_profile_image,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : '',
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : ''
  };

  return normalizeRecipe(raw, 0);
};

const getAllRecipesRaw = async () => {
  const rows = await query(
    `SELECT r.*, u.email AS user_email, u.display_name AS user_display_name, u.profile_image AS user_profile_image
     FROM recipes r
     LEFT JOIN users u ON u.id = r.created_by_user_id`
  );

  return rows.map(mapRecipeRow).filter((item) => item.title);
};

const filterRecipes = (recipes, queryParams) => {
  const {
    title,
    queryText,
    includeIngredients,
    excludeIngredients,
    type,
    cuisine,
    diet,
    maxReadyTime,
    minServings,
    maxServings
  } = queryParams;

  const titleValue = title || queryText;
  const includeList = parseQueryList(includeIngredients);
  const excludeList = parseQueryList(excludeIngredients);
  const types = parseQueryList(type);
  const cuisines = parseQueryList(cuisine);
  const diets = parseQueryList(diet);

  return recipes.filter((recipe) => {
    if (titleValue && !includesToken(recipe.title, titleValue)) return false;
    if (types.length && !types.some((item) => listIncludesToken(recipe.dishTypes, item))) return false;
    if (cuisines.length && !cuisines.some((item) => listIncludesToken(recipe.cuisines, item))) return false;
    if (diets.length && !diets.some((item) => listIncludesToken(recipe.diets, item))) return false;

    if (maxReadyTime && recipe.readyInMinutes !== null && recipe.readyInMinutes > Number(maxReadyTime)) {
      return false;
    }

    if (minServings && recipe.servings !== null && recipe.servings < Number(minServings)) {
      return false;
    }

    if (maxServings && recipe.servings !== null && recipe.servings > Number(maxServings)) {
      return false;
    }

    const ingredientNames = recipe.ingredients.map((item) => item.name || item.original || item.text || item.title || '');
    const canonicalIngredients = ingredientNames.map(canonicalizeIngredient);

    const includesAllRequired = includeList.every((token) => {
      const canonicalToken = canonicalizeIngredient(token);
      return (
        canonicalIngredients.includes(canonicalToken) ||
        listIncludesToken(ingredientNames, token) ||
        listIncludesToken(canonicalIngredients, canonicalToken)
      );
    });

    if (!includesAllRequired) return false;

    const containsExcluded = excludeList.some((token) => {
      const canonicalToken = canonicalizeIngredient(token);
      return (
        canonicalIngredients.includes(canonicalToken) ||
        listIncludesToken(ingredientNames, token) ||
        listIncludesToken(canonicalIngredients, canonicalToken)
      );
    });

    return !containsExcluded;
  });
};

const sortRecipes = (recipes, sortBy = 'popularity', sortDirection = 'desc', ratingsPopularityMap = new Map()) => {
  const direction = sortDirection === 'asc' ? 1 : -1;
  const safeRecipes = Array.isArray(recipes) ? recipes : [];

  const popularityItems = safeRecipes.map((recipe) => {
    const popularity = ratingsPopularityMap.get(Number(recipe.id)) || {
      positiveCount: 0,
      ratingCount: 0,
      averageRating: 0
    };

    return {
      recipe,
      popularity,
      v: Number(popularity.ratingCount) || 0,
      R: Number(popularity.averageRating) || 0
    };
  });

  const ratedItems = popularityItems.filter((item) => item.v > 0);
  const totalVotes = ratedItems.reduce((sum, item) => sum + item.v, 0);
  const weightedRatingsSum = ratedItems.reduce((sum, item) => sum + item.R * item.v, 0);
  const C = totalVotes > 0 ? weightedRatingsSum / totalVotes : 0;

  const voteCounts = ratedItems.map((item) => item.v).sort((a, b) => a - b);
  const percentileIndex = voteCounts.length ? Math.floor((voteCounts.length - 1) * 0.6) : 0;
  const m = voteCounts.length ? Math.max(1, voteCounts[percentileIndex]) : 1;

  const imdbScore = (item) => {
    if (item.v <= 0) return -1;
    return (item.v / (item.v + m)) * item.R + (m / (item.v + m)) * C;
  };

  return [...popularityItems]
    .sort((left, right) => {
      const a = left.recipe;
      const b = right.recipe;

      if (sortBy === 'name') return a.title.localeCompare(b.title, 'uk') * direction;

      if (sortBy === 'time') {
        const timeA = a.readyInMinutes ?? Number.MAX_SAFE_INTEGER;
        const timeB = b.readyInMinutes ?? Number.MAX_SAFE_INTEGER;
        return (timeA - timeB) * direction;
      }

      const scoreA = imdbScore(left);
      const scoreB = imdbScore(right);
      if (scoreA !== scoreB) return (scoreA - scoreB) * direction;
      if (left.v !== right.v) return (left.v - right.v) * direction;
      if (left.R !== right.R) return (left.R - right.R) * direction;
      if (left.popularity.positiveCount !== right.popularity.positiveCount) {
        return (left.popularity.positiveCount - right.popularity.positiveCount) * direction;
      }

      const legacyA = a.popularityScore ?? 0;
      const legacyB = b.popularityScore ?? 0;
      if (legacyA !== legacyB) return (legacyA - legacyB) * direction;

      return a.title.localeCompare(b.title, 'uk');
    })
    .map((item) => item.recipe);
};

const applyRatingStats = (recipe, ratingsStatsMap) => {
  const stats = ratingsStatsMap.get(Number(recipe.id));
  if (!stats) {
    return {
      ...recipe,
      rating: 0,
      ratingCount: 0
    };
  }

  return {
    ...recipe,
    rating: stats.rating,
    ratingCount: stats.ratingCount
  };
};

const toCard = (recipe) => ({
  id: recipe.id,
  title: recipe.title,
  image: recipe.image,
  readyInMinutes: recipe.readyInMinutes,
  servings: recipe.servings,
  summary: recipe.summary,
  cuisines: recipe.cuisines,
  dishTypes: recipe.dishTypes,
  diets: recipe.diets,
  videoUrl: recipe.videoUrl,
  sourceUrl: recipe.sourceUrl,
  rating: recipe.rating,
  ratingCount: recipe.ratingCount,
  createdByUserId: recipe.createdByUserId,
  createdByEmail: recipe.createdByEmail,
  createdByName: recipe.createdByName,
  createdByProfileImage: recipe.createdByProfileImage,
  createdAt: recipe.createdAt,
  updatedAt: recipe.updatedAt
});

const paginate = (items, number = 12, offset = 0) => {
  const safeNumber = Number(number) > 0 ? Number(number) : 12;
  const safeOffset = Number(offset) >= 0 ? Number(offset) : 0;

  return {
    totalResults: items.length,
    offset: safeOffset,
    number: safeNumber,
    results: items.slice(safeOffset, safeOffset + safeNumber)
  };
};

const getRecipes = async (queryParams = {}) => {
  const allRecipes = await getAllRecipesRaw();
  const filtered = filterRecipes(allRecipes, queryParams);
  const ratingsPopularityMap = await getRatingsPopularityMap();
  const sorted = sortRecipes(filtered, queryParams.sortBy, queryParams.sortDirection, ratingsPopularityMap);
  const paged = paginate(sorted, queryParams.number, queryParams.offset);
  const ratingsStatsMap = await getRatingsStatsMap();

  return {
    ...paged,
    results: paged.results.map((recipe) => toCard(applyRatingStats(recipe, ratingsStatsMap)))
  };
};

const searchRecipes = async (queryParams = {}) => getRecipes(queryParams);

const getIngredientOptions = async () => {
  const allRecipes = await getAllRecipesRaw();

  const options = new Set();
  allRecipes.forEach((recipe) => {
    recipe.ingredients.forEach((item) => {
      const value = canonicalizeIngredient(item.name || item.original || item.text || item.title || '');
      if (value) options.add(value);
    });
  });

  return [...options].sort((a, b) => a.localeCompare(b, 'uk'));
};

const getRecipeById = async (id) => {
  const safeId = Number(id);
  if (!Number.isFinite(safeId)) {
    const error = new Error('Некоректний ідентифікатор рецепта');
    error.statusCode = 400;
    throw error;
  }

  const rows = await query(
    `SELECT r.*, u.email AS user_email, u.display_name AS user_display_name, u.profile_image AS user_profile_image
     FROM recipes r
     LEFT JOIN users u ON u.id = r.created_by_user_id
     WHERE r.id = ?
     LIMIT 1`,
    [safeId]
  );

  if (!rows.length) {
    const error = new Error('Рецепт не знайдено');
    error.statusCode = 404;
    throw error;
  }

  const recipe = mapRecipeRow(rows[0]);
  const ratingsStatsMap = await getRatingsStatsMap();
  return applyRatingStats(recipe, ratingsStatsMap);
};

const getRecommendations = async (id, number = 6) => {
  const allRecipes = await getAllRecipesRaw();
  const ratingsStatsMap = await getRatingsStatsMap();

  const target = allRecipes.find((item) => String(item.id) === String(id));
  if (!target) return [];

  const targetTokens = new Set(target.ingredients.map((item) => normalizeText(item.name || item.original || '')));

  return allRecipes
    .filter((item) => String(item.id) !== String(id))
    .map((item) => {
      const ingredients = item.ingredients.map((ing) => normalizeText(ing.name || ing.original || ''));
      const overlap = ingredients.filter((token) => targetTokens.has(token)).length;
      const sameCuisine = item.cuisines.some((c) => target.cuisines.includes(c)) ? 2 : 0;
      const sameType = item.dishTypes.some((d) => target.dishTypes.includes(d)) ? 2 : 0;

      return {
        recipe: item,
        score: overlap + sameCuisine + sameType
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, Number(number) || 6)
    .map((item) => toCard(applyRatingStats(item.recipe, ratingsStatsMap)));
};

const getUserRecipes = async (userId) => {
  const safeUserId = Number(userId);
  if (!Number.isFinite(safeUserId)) return [];

  const ratingsStatsMap = await getRatingsStatsMap();
  const rows = await query(
    `SELECT r.*, u.email AS user_email, u.display_name AS user_display_name, u.profile_image AS user_profile_image
     FROM recipes r
     LEFT JOIN users u ON u.id = r.created_by_user_id
     WHERE r.created_by_user_id = ?
     ORDER BY r.created_at DESC, r.id DESC`,
    [safeUserId]
  );

  return rows
    .map(mapRecipeRow)
    .map((recipe) => toCard(applyRatingStats(recipe, ratingsStatsMap)));
};

const parseUserRecipePayload = (payload = {}, options = {}) => {
  const { requireImage = false } = options;
  const title = String(payload.title || '').trim();
  if (title.length < 3) {
    const error = new Error('Назва рецепта має містити мінімум 3 символи');
    error.statusCode = 400;
    throw error;
  }

  const ingredients = parseStringList(payload.ingredients);
  if (!ingredients.length) {
    const error = new Error('Додайте хоча б 1 інгредієнт');
    error.statusCode = 400;
    throw error;
  }

  const instructionSteps = Array.isArray(payload.instructions)
    ? payload.instructions
        .map((item) => {
          if (typeof item === 'string') {
            return { text: String(item || '').trim(), image: '' };
          }

          return {
            text: String(item?.text || item?.step || '').trim(),
            image: String(item?.image || item?.imageUrl || '').trim()
          };
        })
        .filter((item) => item.text)
    : parseStringList(payload.instructions).map((text) => ({ text: String(text), image: '' }));

  if (!instructionSteps.length) {
    const error = new Error('Додайте хоча б 1 крок приготування');
    error.statusCode = 400;
    throw error;
  }

  const readyInMinutes = parsePositiveNumber(payload.readyInMinutes);
  const servings = parsePositiveNumber(payload.servings);
  const rawImage = String(payload.image || '').trim();

  if (requireImage && !rawImage) {
    const error = new Error('Додайте фото рецепта');
    error.statusCode = 400;
    throw error;
  }

  const image = rawImage || DEFAULT_IMAGE;
  if (image && !image.startsWith('/images/') && !/^https?:\/\//i.test(image)) {
    const error = new Error('Посилання на зображення має починатися з /images/ або http(s)://');
    error.statusCode = 400;
    throw error;
  }

  const videoUrl = String(payload.videoUrl || '').trim();
  if (videoUrl && !isYouTubeUrl(videoUrl)) {
    const error = new Error('Дозволені лише посилання на YouTube');
    error.statusCode = 400;
    throw error;
  }

  const hasInvalidStepImage = instructionSteps.some((item) => {
    const stepImage = String(item.image || '').trim();
    if (!stepImage) return false;
    return !stepImage.startsWith('/images/') && !/^https?:\/\//i.test(stepImage);
  });

  if (hasInvalidStepImage) {
    const error = new Error('Посилання на фото кроку має починатися з /images/ або http(s)://');
    error.statusCode = 400;
    throw error;
  }

  return {
    title,
    image,
    readyInMinutes,
    servings,
    summary: String(payload.summary || '').trim(),
    cuisines: parseStringList(payload.cuisines).map((item) => String(item)),
    dishTypes: parseStringList(payload.dishTypes).map((item) => String(item)),
    diets: parseStringList(payload.diets).map((item) => String(item)),
    videoUrl,
    ingredients,
    instructions: instructionSteps
  };
};

const removeUserUploadedImage = (imagePath = '') => {
  const source = String(imagePath || '').trim();
  if (!source.startsWith('/images/user-recipes/')) return;

  const fileName = path.basename(source);
  if (!fileName) return;

  const fullPath = path.join(__dirname, '..', 'public', 'images', 'user-recipes', fileName);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

const createUserRecipe = async (user, payload = {}) => {
  const safeUserId = Number(user?.id);
  const safeEmail = String(user?.email || '').trim().toLowerCase();
  if (!Number.isFinite(safeUserId) || !safeEmail) {
    const error = new Error('Потрібна авторизація');
    error.statusCode = 401;
    throw error;
  }

  const draft = parseUserRecipePayload(payload, { requireImage: true });
  const createdByName = String(user?.displayName || user?.email || safeEmail).trim();

  const result = await execute(
    `INSERT INTO recipes (
      title, image, ready_in_minutes, servings, summary,
      cuisines_json, dish_types_json, diets_json, ingredients_json, instructions_json,
      video_url, source_url, popularity_score, rating_legacy, rating_count_legacy,
      created_by_user_id, created_by_email, created_by_name, created_by_profile_image,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 0, 0, 0, ?, ?, ?, ?, NOW(), NULL)`,
    [
      draft.title,
      draft.image,
      draft.readyInMinutes,
      draft.servings,
      draft.summary,
      JSON.stringify(draft.cuisines),
      JSON.stringify(draft.dishTypes),
      JSON.stringify(draft.diets),
      JSON.stringify(draft.ingredients),
      JSON.stringify(draft.instructions),
      draft.videoUrl,
      safeUserId,
      safeEmail,
      createdByName,
      String(user?.profileImage || '').trim()
    ]
  );

  return getRecipeById(result.insertId);
};

const updateUserRecipe = async (user, recipeId, payload = {}) => {
  const safeUserId = Number(user?.id);
  const safeEmail = String(user?.email || '').trim().toLowerCase();
  if (!Number.isFinite(safeUserId) || !safeEmail) {
    const error = new Error('Потрібна авторизація');
    error.statusCode = 401;
    throw error;
  }

  const safeRecipeId = Number(recipeId);
  if (!Number.isFinite(safeRecipeId)) {
    const error = new Error('Некоректний ідентифікатор рецепта');
    error.statusCode = 400;
    throw error;
  }

  const rows = await query('SELECT * FROM recipes WHERE id = ? LIMIT 1', [safeRecipeId]);
  if (!rows.length) {
    const error = new Error('Рецепт не знайдено');
    error.statusCode = 404;
    throw error;
  }

  const currentRecipe = rows[0];
  if (Number(currentRecipe.created_by_user_id) !== safeUserId) {
    const error = new Error('Редагувати рецепт може лише автор');
    error.statusCode = 403;
    throw error;
  }

  const draft = parseUserRecipePayload(payload, { requireImage: false });
  const createdByName = String(user?.displayName || user?.email || safeEmail).trim();

  await execute(
    `UPDATE recipes
     SET title = ?, image = ?, ready_in_minutes = ?, servings = ?, summary = ?,
         cuisines_json = ?, dish_types_json = ?, diets_json = ?, ingredients_json = ?, instructions_json = ?,
         video_url = ?, created_by_user_id = ?, created_by_email = ?, created_by_name = ?, created_by_profile_image = ?,
         updated_at = NOW()
     WHERE id = ?`,
    [
      draft.title,
      draft.image,
      draft.readyInMinutes,
      draft.servings,
      draft.summary,
      JSON.stringify(draft.cuisines),
      JSON.stringify(draft.dishTypes),
      JSON.stringify(draft.diets),
      JSON.stringify(draft.ingredients),
      JSON.stringify(draft.instructions),
      draft.videoUrl,
      safeUserId,
      safeEmail,
      createdByName,
      String(user?.profileImage || '').trim(),
      safeRecipeId
    ]
  );

  return getRecipeById(safeRecipeId);
};

const deleteUserRecipe = async (user, recipeId) => {
  const safeUserId = Number(user?.id);
  const safeEmail = String(user?.email || '').trim().toLowerCase();
  if (!Number.isFinite(safeUserId) || !safeEmail) {
    const error = new Error('Потрібна авторизація');
    error.statusCode = 401;
    throw error;
  }

  const safeRecipeId = Number(recipeId);
  if (!Number.isFinite(safeRecipeId)) {
    const error = new Error('Некоректний ідентифікатор рецепта');
    error.statusCode = 400;
    throw error;
  }

  const rows = await query('SELECT * FROM recipes WHERE id = ? LIMIT 1', [safeRecipeId]);
  if (!rows.length) {
    const error = new Error('Рецепт не знайдено');
    error.statusCode = 404;
    throw error;
  }

  const currentRecipe = rows[0];
  if (Number(currentRecipe.created_by_user_id) !== safeUserId) {
    const error = new Error('Видаляти рецепт може лише автор');
    error.statusCode = 403;
    throw error;
  }

  await execute('DELETE FROM recipes WHERE id = ?', [safeRecipeId]);

  try {
    removeUserUploadedImage(currentRecipe.image);
    parseJsonArray(currentRecipe.instructions_json).forEach((step) => removeUserUploadedImage(step?.image));
  } catch {
    // ignore file cleanup errors
  }

  return { success: true, id: safeRecipeId };
};

const deleteUserRecipesByAuthor = async (userId) => {
  const safeUserId = Number(userId);
  if (!Number.isFinite(safeUserId)) return { success: true, deletedRecipeIds: [] };

  const rows = await query('SELECT id, image, instructions_json FROM recipes WHERE created_by_user_id = ?', [safeUserId]);
  if (!rows.length) return { success: true, deletedRecipeIds: [] };

  const ids = rows.map((row) => Number(row.id)).filter((id) => Number.isFinite(id));
  await execute('DELETE FROM recipes WHERE created_by_user_id = ?', [safeUserId]);

  rows.forEach((row) => {
    try {
      removeUserUploadedImage(row.image);
      parseJsonArray(row.instructions_json).forEach((step) => removeUserUploadedImage(step?.image));
    } catch {
      // ignore image cleanup failures
    }
  });

  return {
    success: true,
    deletedRecipeIds: ids
  };
};

module.exports = {
  getRecipes,
  searchRecipes,
  getIngredientOptions,
  getRecipeById,
  getRecommendations,
  getUserRecipes,
  createUserRecipe,
  updateUserRecipe,
  deleteUserRecipe,
  deleteUserRecipesByAuthor
};
