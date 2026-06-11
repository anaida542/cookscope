(() => {
  const detailsContainer = document.getElementById('recipe-details');
  if (!detailsContainer) return;

  const loader = document.getElementById('recipe-loader');
  const errorMessage = document.getElementById('recipe-error');
  const recommendationsGrid = document.getElementById('recommendations-grid');
  const backToCatalogLink = document.querySelector('a.link-btn');
  const catalogNavLink = document.querySelector('.nav-links a[href="/catalog"]');
  const RECENT_KEY_PREFIX = 'recentlyViewedRecipes';
  const RECENT_LIMIT = 8;

  const parts = window.location.pathname.split('/').filter(Boolean);
  const recipeId = parts[parts.length - 1];
  const params = new URLSearchParams(window.location.search);
  const returnTo = params.get('returnTo');
  const safeReturnTo = returnTo && returnTo.startsWith('/catalog') ? returnTo : '/catalog';

  if (backToCatalogLink) {
    backToCatalogLink.href = safeReturnTo;
  }
  if (catalogNavLink) {
    catalogNavLink.href = safeReturnTo;
  }

  const getSession = () => Favorites.getSession();
  const getRecentStorageKey = () => {
    const session = getSession();
    const accountKey = session?.user?.id || session?.user?.email || 'guest';
    return `${RECENT_KEY_PREFIX}:${accountKey}`;
  };
  const storeRecentlyViewed = (recipe) => {
    const currentId = Number(recipe?.id);
    if (!Number.isFinite(currentId) || currentId <= 0) return;

    try {
      const parsed = JSON.parse(localStorage.getItem(getRecentStorageKey()) || '[]');
      const list = Array.isArray(parsed) ? parsed : [];

      const normalizedIds = list
        .map((item) => {
          if (Number.isFinite(Number(item))) return Number(item);
          const objectId = Number(item?.id);
          return Number.isFinite(objectId) ? objectId : null;
        })
        .filter((id) => Number.isFinite(id) && id > 0);

      const deduped = [currentId, ...normalizedIds.filter((id) => id !== currentId)];
      localStorage.setItem(getRecentStorageKey(), JSON.stringify(deduped.slice(0, RECENT_LIMIT)));
    } catch {
      localStorage.setItem(getRecentStorageKey(), JSON.stringify([currentId]));
    }
  };

  const setMainRating = (rating, ratingCount) => {
    const ratingNode = detailsContainer.querySelector('.recipe-main-rating');
    if (!ratingNode) return;
    ratingNode.innerHTML = UI.renderStars(rating, ratingCount);
  };

  const markMyRating = (value) => {
    const buttons = detailsContainer.querySelectorAll('.rate-btn');
    buttons.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.value) === Number(value));
    });
  };

  const setFeedback = (text, isError = false) => {
    const node = document.getElementById('rating-feedback');
    if (!node) return;
    node.textContent = text || '';
    node.classList.toggle('error', isError);
  };

  const toIngredientText = (item) => {
    if (typeof item === 'string') return item;
    if (!item || typeof item !== 'object') return '';
    return item.original || `${item.amount || ''} ${item.unit || ''} ${item.name || ''}`;
  };

  const isIngredientSection = (value = '') => /:\s*$/.test(String(value || '').trim());

  const renderIngredientsList = (items = []) =>
    (items || [])
      .map((item) => String(toIngredientText(item) || '').trim())
      .filter(Boolean)
      .map((text) =>
        isIngredientSection(text)
          ? `<li class="ingredient-section">${text.replace(/:\s*$/, '')}</li>`
          : `<li>${text}</li>`
      )
      .join('');

  const renderInstructionsList = (steps = []) =>
    (steps || [])
      .map((step) => {
        const isObject = step && typeof step === 'object';
        const text = String(isObject ? step.text : step || '').trim();
        if (!text) return '';
        const image = String(isObject ? step.image || '' : '').trim();
        const imageMarkup = image
          ? `<img class="recipe-step-image" src="${image}" alt="Фото кроку: ${text}" loading="lazy" />`
          : '';
        return `<li><p>${text}</p>${imageMarkup}</li>`;
      })
      .filter(Boolean)
      .join('');

  const getVideoEmbedUrl = (url = '') => {
    const source = String(url || '').trim();
    if (!/^https?:\/\//i.test(source)) return '';

    try {
      const parsed = new URL(source);
      const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

      if (host === 'youtube.com' || host === 'm.youtube.com') {
        const id = parsed.searchParams.get('v');
        return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : '';
      }

      if (host === 'youtu.be') {
        const id = parsed.pathname.split('/').filter(Boolean)[0];
        return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : '';
      }

    } catch {
      return '';
    }

    return '';
  };

  const renderRecipe = (recipe) => {
    const tags = [...(recipe.dishTypes || []), ...(recipe.cuisines || []), ...(recipe.diets || [])];
    const imageSrc = recipe.image || '/images/placeholder-recipe.svg';
    const videoUrl = String(recipe.videoUrl || '').trim();
    const videoEmbedUrl = getVideoEmbedUrl(videoUrl);
    const authorProfileHref = Number.isFinite(Number(recipe.createdByUserId))
      ? `/user/${Number(recipe.createdByUserId)}`
      : '';
    const videoBlock = videoEmbedUrl
      ? `
        <div class="recipe-video-block">
          <h3>Відео рецепта</h3>
          <iframe class="recipe-video" src="${videoEmbedUrl}" title="Відео рецепта: ${recipe.title}" loading="lazy" allowfullscreen></iframe>
        </div>
      `
      : '';

    detailsContainer.innerHTML = `
      <div>
        <img class="recipe-image" src="${imageSrc}" alt="${recipe.title}" loading="lazy" />
        ${videoBlock}
        <h3>Інгредієнти</h3>
        <ul class="list ingredients-list">${renderIngredientsList(recipe.ingredients)}</ul>
        <h3>Покрокове приготування</h3>
        <ol class="list instructions-list">${renderInstructionsList(recipe.instructions || [{ text: 'Інструкція відсутня', image: '' }])}</ol>
        <p class="recipe-author">
          ${
            authorProfileHref
              ? `<a class="author-link" href="${authorProfileHref}" aria-label="Перейти до профілю автора ${UI.getRecipeAuthorLabel(recipe)}"><img class="author-avatar" src="${UI.getRecipeAuthorAvatar(recipe)}" alt="Аватар автора" loading="lazy" /></a>`
              : `<img class="author-avatar" src="${UI.getRecipeAuthorAvatar(recipe)}" alt="Аватар автора" loading="lazy" />`
          }
          <span>Опублікував(ла): ${UI.getRecipeAuthorLabel(recipe)}</span>
        </p>
      </div>
      <div>
        <h1>${recipe.title}</h1>
        <div class="rating recipe-main-rating">${UI.renderStars(recipe.rating, recipe.ratingCount)}</div>
        <div class="card-meta">
          <span>Час: ${recipe.readyInMinutes || '-'} хв</span>
          <span>Порції: ${recipe.servings || '-'}</span>
        </div>
        <p>${UI.stripHtml(recipe.summary || '')}</p>
        <div class="tags">
          ${tags.map((tag) => `<span class="tag">${UI.localizeTag(tag)}</span>`).join('') || '<span class="tag">без тегів</span>'}
        </div>
        <div style="margin-top: 12px; display: flex; gap: 8px; align-items: center;">
          <button id="recipe-favorite-button" class="icon-btn ${Favorites.isFavorite(recipe.id) ? 'active' : ''}" type="button">
            ${Favorites.isFavorite(recipe.id) ? 'В обраному' : 'В обране'}
          </button>
        </div>

        <section class="rate-box">
          <h3>Оцінити рецепт</h3>
          <p id="rating-auth-status" class="rate-muted"></p>

          <div id="rating-controls" class="rate-controls hidden">
            <div class="rate-buttons">
              <button type="button" class="rate-btn" data-value="1">1★</button>
              <button type="button" class="rate-btn" data-value="2">2★</button>
              <button type="button" class="rate-btn" data-value="3">3★</button>
              <button type="button" class="rate-btn" data-value="4">4★</button>
              <button type="button" class="rate-btn" data-value="5">5★</button>
            </div>
          </div>

          <p id="rating-feedback" class="rate-muted"></p>
        </section>
      </div>
    `;

    const mainImage = detailsContainer.querySelector('.recipe-image');
    if (mainImage) {
      mainImage.onerror = () => {
        mainImage.onerror = null;
        mainImage.src = '/images/placeholder-recipe.svg';
      };
    }
    detailsContainer.querySelectorAll('.recipe-step-image').forEach((stepImage) => {
      stepImage.onerror = () => {
        stepImage.onerror = null;
        stepImage.src = '/images/placeholder-recipe.svg';
      };
    });
    const authorAvatarNode = detailsContainer.querySelector('.author-avatar');
    if (authorAvatarNode) {
      authorAvatarNode.onerror = () => {
        authorAvatarNode.onerror = null;
        authorAvatarNode.src = '/images/profile-placeholder.svg';
      };
    }

    const favoriteButton = document.getElementById('recipe-favorite-button');
    favoriteButton?.addEventListener('click', async () => {
      try {
        const active = await Favorites.toggle({
          id: recipe.id,
          title: recipe.title,
          image: recipe.image,
          readyInMinutes: recipe.readyInMinutes,
          servings: recipe.servings,
          summary: recipe.summary
        });

        favoriteButton.classList.toggle('active', active);
        favoriteButton.textContent = active ? 'В обраному' : 'В обране';
      } catch (error) {
        const message = error.message || 'Не вдалося оновити обране';
        alert(message);
      }
    });
  };

  const setupRatingPanel = async (recipe) => {
    const controls = document.getElementById('rating-controls');
    const status = document.getElementById('rating-auth-status');

    const setAuthUi = (session) => {
      const isLoggedIn = Boolean(session?.token && session?.user?.email);
      controls?.classList.toggle('hidden', !isLoggedIn);
      if (status) {
        const identity = session?.user?.displayName || session?.user?.email;
        status.innerHTML = isLoggedIn
          ? `Ви увійшли як: ${identity}`
          : 'Щоб оцінити рецепт, <a href="/account">увійдіть в акаунт</a>.';
      }
    };

    const syncMyRating = async (session) => {
      if (!session?.token) {
        markMyRating(null);
        return;
      }

      try {
        const payload = await Api.getMyRecipeRating(recipe.id, session.token);
        markMyRating(payload.myRating);
      } catch {
        markMyRating(null);
      }
    };

    const ensureSession = async () => {
      const saved = getSession();
      if (!saved?.token) {
        setAuthUi(null);
        return null;
      }

      try {
        const payload = await Api.getMe(saved.token);
        const session = {
          token: saved.token,
          user: payload.user
        };
        Favorites.saveSession(session);
        setAuthUi(session);
        await syncMyRating(session);
        return session;
      } catch {
        Favorites.clearSession();
        setAuthUi(null);
        return null;
      }
    };

    detailsContainer.querySelectorAll('.rate-btn').forEach((button) => {
      button.addEventListener('click', async () => {
        const session = getSession();
        if (!session?.token) {
          setFeedback('Спочатку увійдіть або створіть акаунт.', true);
          setAuthUi(null);
          return;
        }

        const value = Number(button.dataset.value);
        const isActive = button.classList.contains('active');
        setFeedback('Зберігаємо оцінку...');

        try {
          const payload = isActive
            ? await Api.clearRecipeRating(recipe.id, session.token)
            : await Api.rateRecipe(recipe.id, value, session.token);

          markMyRating(payload.myRating);
          setMainRating(payload.rating, payload.ratingCount);
          setFeedback(isActive ? 'Оцінку знято.' : `Оцінку ${payload.myRating}★ збережено.`);
        } catch (error) {
          if (String(error.message || '').toLowerCase().includes('авториза')) {
            Favorites.clearSession();
            setAuthUi(null);
          }
          setFeedback(error.message, true);
        }
      });
    });

    await ensureSession();
  };

  const renderRecommendations = async () => {
    try {
      const data = await Api.getRecommendations(recipeId, { number: 6 });
      if (data.results?.length) {
        UI.renderCards(recommendationsGrid, data.results.slice(0, 6));
      }
    } catch {
      recommendationsGrid.innerHTML = '';
    }
  };

  const load = async () => {
    try {
      await Favorites.init();
      const recipe = await Api.getRecipeById(recipeId);
      storeRecentlyViewed(recipe);
      renderRecipe(recipe);
      detailsContainer.classList.remove('hidden');
      await setupRatingPanel(recipe);
      renderRecommendations();
    } catch (error) {
      errorMessage.textContent = error.message;
      errorMessage.classList.remove('hidden');
    } finally {
      loader.classList.add('hidden');
    }
  };

  load();
})();
