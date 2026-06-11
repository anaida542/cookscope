const UI = (() => {
  const stripHtml = (text = '') => text.replace(/<[^>]*>/g, '').trim();

  const TAG_TRANSLATIONS = {
    'main course': 'основна страва',
    'side dish': 'гарнір',
    dessert: 'десерт',
    salad: 'салат',
    soup: 'суп',
    snack: 'закуска',
    drink: 'напій',
    ukrainian: 'українська',
    italian: 'італійська',
    french: 'французька',
    mexican: 'мексиканська',
    american: 'американська',
    japanese: 'японська',
    mediterranean: 'середземноморська',
    thai: 'тайська',
    indian: 'індійська',
    vegetarian: 'вегетаріанська (молочні/яйця)',
    vegan: 'веганська (рослинна)',
    'gluten free': 'без глютену',
    ketogenic: 'кето',
    paleo: 'палео'
  };

  const localizeTag = (tag = '') => {
    const normalized = String(tag).trim().toLowerCase();
    return TAG_TRANSLATIONS[normalized] || String(tag).trim();
  };

  const getRecipeHref = (recipeId) => {
    const searchParams = new URLSearchParams(window.location.search);
    const fromReturnTo = searchParams.get('returnTo');
    const isCatalogPath = window.location.pathname.startsWith('/catalog');
    const currentCatalogUrl = `${window.location.pathname}${window.location.search}`;
    const returnTo =
      window.location.pathname.startsWith('/recipe') && fromReturnTo
        ? fromReturnTo
        : isCatalogPath
          ? currentCatalogUrl
          : '';

    if (!returnTo || !returnTo.startsWith('/catalog')) {
      return `/recipe/${recipeId}`;
    }

    return `/recipe/${recipeId}?returnTo=${encodeURIComponent(returnTo)}`;
  };

  const shorten = (text = '', max = 130) => {
    if (text.length <= max) return text;
    return `${text.slice(0, max).trim()}...`;
  };

  const getRecipeAuthorLabel = (recipe = {}) =>
    String(recipe.createdByName || recipe.createdByEmail || 'CookScope').trim() || 'CookScope';
  const getRecipeAuthorAvatar = (recipe = {}) =>
    String(recipe.createdByProfileImage || '/images/profile-placeholder.svg').trim() || '/images/profile-placeholder.svg';
  const getAuthorProfileHref = (recipe = {}) => {
    const id = Number(recipe.createdByUserId);
    if (!Number.isFinite(id)) return '';
    return `/user/${id}`;
  };

  const renderStars = (rating, ratingCount = 0) => {
    const safeRating = Number.isFinite(Number(rating)) ? Number(rating) : 0;
    const safeCount = Number.isFinite(Number(ratingCount)) ? Math.max(0, Math.round(Number(ratingCount))) : 0;
    if (safeCount === 0) {
      return `<span class="rating-empty">Немає оцінок</span>`;
    }
    const filled = Math.max(0, Math.min(5, Math.round(safeRating)));
    const stars = `${'★'.repeat(filled)}${'☆'.repeat(5 - filled)}`;
    return `<span class="rating-stars" aria-label="Оцінка ${safeRating.toFixed(1)} з 5">${stars}</span><span class="rating-value">${safeRating.toFixed(1)} (${safeCount})</span>`;
  };

  const createFavoriteButton = (recipe) => {
    const recipeId = Number(recipe.id);
    const button = document.createElement('button');
    button.className = `icon-btn ${Favorites.isFavorite(recipeId) ? 'active' : ''}`;
    button.type = 'button';
    button.dataset.recipeId = String(recipeId);
    button.textContent = Favorites.isFavorite(recipeId) ? 'В обраному' : 'В обране';

    button.addEventListener('click', async () => {
      try {
        const favorite = await Favorites.toggle({
          id: recipeId,
          title: recipe.title,
          image: recipe.image,
          readyInMinutes: recipe.readyInMinutes,
          servings: recipe.servings,
          summary: recipe.summary
        });

        const selector = `.icon-btn[data-recipe-id="${recipeId}"]`;
        document.querySelectorAll(selector).forEach((node) => {
          node.classList.toggle('active', favorite);
          node.textContent = favorite ? 'В обраному' : 'В обране';
        });
      } catch (error) {
        alert(error.message || 'Не вдалося оновити обране');
      }
    });

    return button;
  };

  const createRecipeCard = (recipe, options = {}) => {
    const showFavorite = options.showFavorite !== false;
    const showAuthor = options.showAuthor !== false;
    const onEdit = typeof options.onEdit === 'function' ? options.onEdit : null;
    const onDelete = typeof options.onDelete === 'function' ? options.onDelete : null;
    const fullWidthDelete = options.fullWidthDelete === true;
    const currentUserId = Number(options.currentUserId);
    const canEdit = onEdit && Number.isFinite(currentUserId) && Number(recipe.createdByUserId) === currentUserId;
    const canDelete = onDelete && Number.isFinite(currentUserId) && Number(recipe.createdByUserId) === currentUserId;
    const article = document.createElement('article');
    article.className = 'recipe-card';
    const imageSrc = recipe.image || '/images/placeholder-recipe.svg';
    const recipeHref = getRecipeHref(recipe.id);
    const authorLabel = getRecipeAuthorLabel(recipe);
    const authorAvatar = getRecipeAuthorAvatar(recipe);
    const authorHref = getAuthorProfileHref(recipe);
    const deleteRowClass = fullWidthDelete ? 'card-actions-secondary full-width' : 'card-actions-secondary';
    const deleteRowMarkup = canDelete ? `<div class="${deleteRowClass}"></div>` : '';
    const authorMarkup = showAuthor
      ? `
        <p class="card-author">
          ${
            authorHref
              ? `<a class="author-link" href="${authorHref}" aria-label="Перейти до профілю автора ${authorLabel}"><img class="author-avatar" src="${authorAvatar}" alt="Аватар автора" loading="lazy" /></a>`
              : `<img class="author-avatar" src="${authorAvatar}" alt="Аватар автора" loading="lazy" />`
          }
          <span>Автор: ${authorLabel}</span>
        </p>
      `
      : '';

    article.innerHTML = `
      <a href="${recipeHref}" aria-label="Перейти до рецепта: ${recipe.title}">
        <img src="${imageSrc}" alt="${recipe.title}" loading="lazy" />
      </a>
      <div class="card-content">
        <h3 class="card-title">${recipe.title}</h3>
        <div class="rating">${renderStars(recipe.rating, recipe.ratingCount)}</div>
        <div class="card-meta">
          <span>Час: ${recipe.readyInMinutes || '-'} хв</span>
          <span>Порції: ${recipe.servings || '-'}</span>
        </div>
        <p class="card-summary">${shorten(stripHtml(recipe.summary || 'Опис відсутній'))}</p>
        ${authorMarkup}
        <div class="card-actions">
          <a class="btn btn-light" href="${recipeHref}">Детальніше</a>
        </div>
        ${deleteRowMarkup}
      </div>
    `;

    const image = article.querySelector('img');
    if (image) {
      image.onerror = () => {
        image.onerror = null;
        image.src = '/images/placeholder-recipe.svg';
      };
    }
    const authorAvatarNode = article.querySelector('.author-avatar');
    if (authorAvatarNode) {
      authorAvatarNode.onerror = () => {
        authorAvatarNode.onerror = null;
        authorAvatarNode.src = '/images/profile-placeholder.svg';
      };
    }

    const actions = article.querySelector('.card-actions');
    if (showFavorite) {
      actions.appendChild(createFavoriteButton(recipe));
    }
    if (canEdit) {
      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'btn btn-light';
      editButton.textContent = 'Редагувати';
      editButton.addEventListener('click', () => onEdit(recipe));
      actions.appendChild(editButton);
    }
    if (canDelete) {
      const secondaryActions = article.querySelector('.card-actions-secondary');
      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'btn btn-light';
      deleteButton.textContent = 'Видалити';
      deleteButton.addEventListener('click', () => onDelete(recipe));
      secondaryActions?.appendChild(deleteButton);
    }

    return article;
  };

  const renderCards = (container, recipes, options = {}) => {
    container.innerHTML = '';
    recipes.forEach((recipe) => container.appendChild(createRecipeCard(recipe, options)));
  };

  return {
    stripHtml,
    localizeTag,
    getRecipeAuthorLabel,
    getRecipeAuthorAvatar,
    renderStars,
    renderCards
  };
})();

