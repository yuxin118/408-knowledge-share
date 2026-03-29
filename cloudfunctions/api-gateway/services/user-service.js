const cloud = require('wx-server-sdk');

const database = cloud.database();
const userCollectionName = 'users';

async function findUserByOpenId(userOpenId) {
  const queryResult = await database
    .collection(userCollectionName)
    .where({ openId: userOpenId })
    .limit(1)
    .get();

  return queryResult.data.length > 0 ? queryResult.data[0] : null;
}

async function getOrCreateUserByOpenId(userOpenId) {
  const existingUserRecord = await findUserByOpenId(userOpenId);
  if (existingUserRecord) {
    return {
      userRecord: existingUserRecord,
      isNewUser: false,
    };
  }

  const addResult = await database.collection(userCollectionName).add({
    data: {
      openId: userOpenId,
      nickName: '',
      avatarUrl: '',
      favorites: [],
      createTime: database.serverDate(),
      updateTime: database.serverDate(),
    },
  });

  const createdUserRecord = await database
    .collection(userCollectionName)
    .doc(addResult._id)
    .get();

  return {
    userRecord: createdUserRecord.data,
    isNewUser: true,
  };
}

async function updateUserProfileByOpenId(userOpenId, nickName, avatarUrl) {
  await database
    .collection(userCollectionName)
    .where({ openId: userOpenId })
    .update({
      data: {
        nickName,
        avatarUrl,
        updateTime: database.serverDate(),
      },
    });

  return findUserByOpenId(userOpenId);
}

function normalizeFavorites(favoritesValue) {
  return Array.isArray(favoritesValue) ? favoritesValue.filter((x) => typeof x === 'string') : [];
}

async function getFavoritesByOpenId(userOpenId) {
  const userRecord = await findUserByOpenId(userOpenId);
  if (!userRecord) return [];
  return normalizeFavorites(userRecord.favorites);
}

async function setFavoritesByOpenId(userOpenId, favorites) {
  const normalized = Array.isArray(favorites) ? [...new Set(favorites.filter((x) => typeof x === 'string'))] : [];
  await database
    .collection(userCollectionName)
    .where({ openId: userOpenId })
    .update({
      data: {
        favorites: normalized,
        updateTime: database.serverDate(),
      },
    });

  return normalized;
}

module.exports = {
  findUserByOpenId,
  getOrCreateUserByOpenId,
  updateUserProfileByOpenId,
  getFavoritesByOpenId,
  setFavoritesByOpenId,
};
