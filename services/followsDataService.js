const { query, execute } = require('./db');

const toSafeId = (value) => {
  const id = Number(value);
  return Number.isFinite(id) ? id : null;
};

const isFollowing = async (followerUserId, followingUserId) => {
  const followerId = toSafeId(followerUserId);
  const followingId = toSafeId(followingUserId);
  if (!followerId || !followingId) return false;

  const rows = await query(
    'SELECT 1 FROM follows WHERE follower_user_id = ? AND following_user_id = ? LIMIT 1',
    [followerId, followingId]
  );
  return Boolean(rows.length);
};

const followUser = async (followerUserId, followingUserId) => {
  const followerId = toSafeId(followerUserId);
  const followingId = toSafeId(followingUserId);
  if (!followerId || !followingId || followerId === followingId) return;

  await execute(
    `INSERT INTO follows (follower_user_id, following_user_id, created_at)
     VALUES (?, ?, NOW())
     ON DUPLICATE KEY UPDATE created_at = created_at`,
    [followerId, followingId]
  );
};

const unfollowUser = async (followerUserId, followingUserId) => {
  const followerId = toSafeId(followerUserId);
  const followingId = toSafeId(followingUserId);
  if (!followerId || !followingId) return;

  await execute('DELETE FROM follows WHERE follower_user_id = ? AND following_user_id = ?', [followerId, followingId]);
};

const getFollowersCount = async (userId) => {
  const safeUserId = toSafeId(userId);
  if (!safeUserId) return 0;

  const rows = await query('SELECT COUNT(*) AS count_value FROM follows WHERE following_user_id = ?', [safeUserId]);
  return Number(rows[0]?.count_value) || 0;
};

const getFollowingCount = async (userId) => {
  const safeUserId = toSafeId(userId);
  if (!safeUserId) return 0;

  const rows = await query('SELECT COUNT(*) AS count_value FROM follows WHERE follower_user_id = ?', [safeUserId]);
  return Number(rows[0]?.count_value) || 0;
};

const getFollowerUserIds = async (userId) => {
  const safeUserId = toSafeId(userId);
  if (!safeUserId) return [];

  const rows = await query('SELECT follower_user_id FROM follows WHERE following_user_id = ?', [safeUserId]);
  return rows.map((item) => Number(item.follower_user_id)).filter((id) => Number.isFinite(id));
};

const getFollowingUserIds = async (userId) => {
  const safeUserId = toSafeId(userId);
  if (!safeUserId) return [];

  const rows = await query('SELECT following_user_id FROM follows WHERE follower_user_id = ?', [safeUserId]);
  return rows.map((item) => Number(item.following_user_id)).filter((id) => Number.isFinite(id));
};

const removeUserRelations = async (userId) => {
  const safeUserId = toSafeId(userId);
  if (!safeUserId) return;

  await execute('DELETE FROM follows WHERE follower_user_id = ? OR following_user_id = ?', [safeUserId, safeUserId]);
};

module.exports = {
  isFollowing,
  followUser,
  unfollowUser,
  getFollowersCount,
  getFollowingCount,
  getFollowerUserIds,
  getFollowingUserIds,
  removeUserRelations
};
