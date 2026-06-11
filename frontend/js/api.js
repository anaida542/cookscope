const Api = (() => {
  const request = async (url, params = {}, options = {}) => {
    const method = options.method || 'GET';
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, value);
      }
    });

    const targetUrl = method === 'GET' ? `${url}?${query.toString()}`.replace(/\?$/, '') : url;
    const response = await fetch(targetUrl, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.message || 'Помилка запиту до сервера');
    }

    return response.json();
  };

  const authHeaders = (token) => (token ? { Authorization: `Bearer ${token}` } : {});

  return {
    getRecipes: (params) => request('/api/recipes', params),
    searchRecipes: (params) => request('/api/recipes/search', params),
    getIngredientOptions: () => request('/api/recipes/meta/ingredients'),
    getRecipeById: (id) => request(`/api/recipes/${id}`),
    getRecommendations: (id, params) => request(`/api/recipes/recommendations/${id}`, params),
    createRecipe: (payload, token) => request('/api/recipes/user', {}, { method: 'POST', headers: authHeaders(token), body: payload }),
    updateRecipe: (id, payload, token) =>
      request(`/api/recipes/user/${id}`, {}, { method: 'PATCH', headers: authHeaders(token), body: payload }),
    deleteRecipe: (id, token) => request(`/api/recipes/user/${id}`, {}, { method: 'DELETE', headers: authHeaders(token) }),
    getMyRecipes: (token) => request('/api/recipes/user/mine', {}, { headers: authHeaders(token) }),
    uploadRecipeImage: (dataUrl, token) =>
      request('/api/recipes/user/upload-image', {}, { method: 'POST', headers: authHeaders(token), body: { dataUrl } }),

    register: (email, password, displayName) =>
      request('/api/auth/register', {}, { method: 'POST', body: { email, password, displayName } }),
    login: (email, password) => request('/api/auth/login', {}, { method: 'POST', body: { email, password } }),
    getMe: (token) => request('/api/auth/me', {}, { headers: authHeaders(token) }),
    updateProfile: (payload, token) => request('/api/auth/profile', {}, { method: 'PATCH', headers: authHeaders(token), body: payload }),
    deleteProfile: (token, password) => request('/api/auth/profile', {}, { method: 'DELETE', headers: authHeaders(token), body: { password } }),
    uploadProfileImage: (dataUrl, token) =>
      request('/api/auth/upload-profile-image', {}, { method: 'POST', headers: authHeaders(token), body: { dataUrl } }),

    getFavorites: (token) => request('/api/favorites', {}, { headers: authHeaders(token) }),
    getFavoriteIds: (token) => request('/api/favorites/ids', {}, { headers: authHeaders(token) }),
    addFavorite: (recipeId, token) => request(`/api/favorites/${recipeId}`, {}, { method: 'POST', headers: authHeaders(token) }),
    removeFavorite: (recipeId, token) => request(`/api/favorites/${recipeId}`, {}, { method: 'DELETE', headers: authHeaders(token) }),

    rateRecipe: (id, value, token) =>
      request(`/api/recipes/${id}/rating`, {}, { method: 'POST', headers: authHeaders(token), body: { value } }),
    clearRecipeRating: (id, token) => request(`/api/recipes/${id}/rating`, {}, { method: 'DELETE', headers: authHeaders(token) }),
    getMyRecipeRating: (id, token) => request(`/api/recipes/${id}/rating/my`, {}, { headers: authHeaders(token) }),

    searchUsers: (params, token) => request('/api/users/search', params, { headers: authHeaders(token) }),
    getUserProfile: (id, token) => request(`/api/users/${id}`, {}, { headers: authHeaders(token) }),
    getUserFollowers: (id, token) => request(`/api/users/${id}/followers`, {}, { headers: authHeaders(token) }),
    getUserFollowing: (id, token) => request(`/api/users/${id}/following`, {}, { headers: authHeaders(token) }),
    followUser: (id, token) => request(`/api/users/${id}/follow`, {}, { method: 'POST', headers: authHeaders(token) }),
    unfollowUser: (id, token) => request(`/api/users/${id}/follow`, {}, { method: 'DELETE', headers: authHeaders(token) })
  };
})();

