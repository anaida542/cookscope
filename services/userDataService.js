const crypto = require('crypto');
const { query, execute } = require('./db');

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();
const normalizeDisplayName = (displayName) => String(displayName || '').trim();
const normalizeProfileImage = (profileImage) => String(profileImage || '').trim();
const normalizeHideFavorites = (hideFavorites) => {
  if (typeof hideFavorites === 'boolean') return hideFavorites;
  if (typeof hideFavorites === 'number') return hideFavorites === 1;
  const value = String(hideFavorites || '').trim().toLowerCase();
  if (!value) return false;
  return value === 'true' || value === '1' || value === 'yes' || value === 'on';
};

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
const validatePassword = (password) => String(password || '').length >= 6;
const validateDisplayName = (displayName) => {
  const value = normalizeDisplayName(displayName);
  return !value || value.length >= 2;
};

const validateProfileImage = (profileImage) => {
  const value = normalizeProfileImage(profileImage);
  if (!value) return true;
  return value.startsWith('/images/') || /^https?:\/\//i.test(value);
};

const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => {
  const hash = crypto.pbkdf2Sync(String(password), salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
};

const verifyPassword = (password, passwordHash) => {
  const source = String(passwordHash || '');
  const [salt, storedHash] = source.split(':');
  if (!salt || !storedHash) return false;

  const computedHash = crypto.pbkdf2Sync(String(password), salt, 100000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(storedHash, 'hex'), Buffer.from(computedHash, 'hex'));
};

const createToken = () => crypto.randomBytes(24).toString('hex');
const defaultDisplayNameFromEmail = (email) => {
  const source = normalizeEmail(email);
  const localPart = source.split('@')[0] || 'Користувач';
  return localPart.slice(0, 32);
};

const mapUserRow = (row) => {
  if (!row) return null;

  return {
    id: Number(row.id),
    email: String(row.email || '').toLowerCase(),
    passwordHash: String(row.password_hash || ''),
    token: String(row.token || ''),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : '',
    displayName: String(row.display_name || ''),
    profileImage: String(row.profile_image || ''),
    hideFavorites: Boolean(row.hide_favorites)
  };
};

const toPublicUser = (user) => ({
  id: user.id,
  email: user.email,
  displayName: normalizeDisplayName(user.displayName) || defaultDisplayNameFromEmail(user.email),
  profileImage: normalizeProfileImage(user.profileImage),
  hideFavorites: normalizeHideFavorites(user.hideFavorites),
  createdAt: user.createdAt
});

const registerUser = async (email, password, displayName) => {
  const normalizedEmail = normalizeEmail(email);
  const normalizedDisplayName = normalizeDisplayName(displayName);

  if (!validateEmail(normalizedEmail)) {
    const error = new Error('Некоректний email');
    error.statusCode = 400;
    throw error;
  }

  if (!validatePassword(password)) {
    const error = new Error('Пароль має містити мінімум 6 символів');
    error.statusCode = 400;
    throw error;
  }

  if (!normalizedDisplayName || !validateDisplayName(normalizedDisplayName)) {
    const error = new Error('Відображуване імʼя є обовʼязковим та має містити мінімум 2 символи');
    error.statusCode = 400;
    throw error;
  }

  const token = createToken();

  try {
    await execute(
      `INSERT INTO users (email, password_hash, token, created_at, display_name, profile_image, hide_favorites)
       VALUES (?, ?, ?, NOW(), ?, '', 0)`,
      [normalizedEmail, hashPassword(password), token, normalizedDisplayName]
    );
  } catch (dbError) {
    if (dbError?.code === 'ER_DUP_ENTRY') {
      const error = new Error('Користувач з таким email вже існує');
      error.statusCode = 409;
      throw error;
    }
    throw dbError;
  }

  const rows = await query('SELECT * FROM users WHERE email = ? LIMIT 1', [normalizedEmail]);
  const user = mapUserRow(rows[0]);

  return {
    user: toPublicUser(user),
    token
  };
};

const loginUser = async (email, password) => {
  const normalizedEmail = normalizeEmail(email);
  const rows = await query('SELECT * FROM users WHERE email = ? LIMIT 1', [normalizedEmail]);
  const user = mapUserRow(rows[0]);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    const error = new Error('Невірний email або пароль');
    error.statusCode = 401;
    throw error;
  }

  const token = createToken();
  await execute('UPDATE users SET token = ? WHERE id = ?', [token, user.id]);

  return {
    user: toPublicUser({ ...user, token }),
    token
  };
};

const getUserByToken = async (token) => {
  const safeToken = String(token || '').trim();
  if (!safeToken) return null;

  const rows = await query('SELECT * FROM users WHERE token = ? LIMIT 1', [safeToken]);
  return mapUserRow(rows[0]);
};

const getPublicUserById = async (id) => {
  const safeId = Number(id);
  if (!Number.isFinite(safeId)) return null;

  const rows = await query('SELECT * FROM users WHERE id = ? LIMIT 1', [safeId]);
  const user = mapUserRow(rows[0]);
  return user ? toPublicUser(user) : null;
};

const searchPublicUsers = async (queryText = '', limit = 30, offset = 0) => {
  const token = String(queryText || '').trim().toLowerCase();
  const hasLimit = limit !== null && limit !== undefined && String(limit).trim() !== '';
  const safeLimit = hasLimit ? Math.max(1, Math.min(100, Number(limit) || 30)) : null;
  const safeOffset = Math.max(0, Number(offset) || 0);

  const params = [];
  let sql = 'SELECT * FROM users';

  if (token) {
    sql += ' WHERE LOWER(COALESCE(display_name, email)) LIKE ?';
    params.push(`%${token}%`);
  }

  sql += ' ORDER BY COALESCE(display_name, email) ASC';

  if (safeLimit) {
    sql += ' LIMIT ? OFFSET ?';
    params.push(safeLimit, safeOffset);
  }

  const rows = await query(sql, params);
  return rows.map(mapUserRow).filter(Boolean).map(toPublicUser);
};

const updateUserProfile = async (token, payload = {}) => {
  const safeToken = String(token || '').trim();
  if (!safeToken) {
    const error = new Error('Потрібна авторизація');
    error.statusCode = 401;
    throw error;
  }

  const currentRows = await query('SELECT * FROM users WHERE token = ? LIMIT 1', [safeToken]);
  const user = mapUserRow(currentRows[0]);

  if (!user) {
    const error = new Error('Потрібна авторизація');
    error.statusCode = 401;
    throw error;
  }

  const nextEmail = normalizeEmail(payload.email ?? user.email);
  const nextDisplayName = normalizeDisplayName(payload.displayName ?? user.displayName);
  const nextProfileImage = normalizeProfileImage(payload.profileImage ?? user.profileImage);
  const nextHideFavorites =
    payload.hideFavorites === undefined ? normalizeHideFavorites(user.hideFavorites) : normalizeHideFavorites(payload.hideFavorites);

  if (!validateEmail(nextEmail)) {
    const error = new Error('Некоректний email');
    error.statusCode = 400;
    throw error;
  }

  if (!validateDisplayName(nextDisplayName)) {
    const error = new Error('Імʼя має містити мінімум 2 символи або бути порожнім');
    error.statusCode = 400;
    throw error;
  }

  if (!validateProfileImage(nextProfileImage)) {
    const error = new Error('Фото профілю має починатися з /images/ або http(s)://');
    error.statusCode = 400;
    throw error;
  }

  try {
    await execute(
      `UPDATE users
       SET email = ?, display_name = ?, profile_image = ?, hide_favorites = ?
       WHERE id = ?`,
      [nextEmail, nextDisplayName, nextProfileImage, nextHideFavorites ? 1 : 0, user.id]
    );
  } catch (dbError) {
    if (dbError?.code === 'ER_DUP_ENTRY') {
      const error = new Error('Користувач з таким email вже існує');
      error.statusCode = 409;
      throw error;
    }
    throw dbError;
  }

  const updatedRows = await query('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
  return toPublicUser(mapUserRow(updatedRows[0]));
};

const verifyUserPasswordByToken = async (token, password) => {
  const safeToken = String(token || '').trim();
  if (!safeToken) return false;

  const rows = await query('SELECT password_hash FROM users WHERE token = ? LIMIT 1', [safeToken]);
  const passwordHash = rows[0]?.password_hash;
  if (!passwordHash) return false;

  return verifyPassword(password, passwordHash);
};

const deleteUserByToken = async (token) => {
  const safeToken = String(token || '').trim();
  if (!safeToken) {
    const error = new Error('Потрібна авторизація');
    error.statusCode = 401;
    throw error;
  }

  const rows = await query('SELECT * FROM users WHERE token = ? LIMIT 1', [safeToken]);
  const user = mapUserRow(rows[0]);

  if (!user) {
    const error = new Error('Потрібна авторизація');
    error.statusCode = 401;
    throw error;
  }

  await execute('DELETE FROM users WHERE id = ?', [user.id]);
  return toPublicUser(user);
};

module.exports = {
  registerUser,
  loginUser,
  getUserByToken,
  getPublicUserById,
  searchPublicUsers,
  updateUserProfile,
  verifyUserPasswordByToken,
  deleteUserByToken
};
