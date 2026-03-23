// 云函数：updateUserProfile
// 职责：更新用户的昵称和头像（新用户首次设置，或已有用户修改）
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const USERS_COLLECTION = 'users';

/**
 * @param {object} event
 * @param {string} event.nickName  - 用户昵称
 * @param {string} event.avatarUrl - 用户头像 URL（临时文件或云存储 fileID）
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const { nickName = '', avatarUrl = '' } = event;

  if (!OPENID) {
    return { success: false, error: 'OPENID 获取失败' };
  }

  if (!nickName.trim()) {
    return { success: false, error: '昵称不能为空' };
  }

  try {
    await db
      .collection(USERS_COLLECTION)
      .where({ openId: OPENID })
      .update({
        data: {
          nickName: nickName.trim(),
          avatarUrl,
          updateTime: db.serverDate(),
        },
      });

    return { success: true };
  } catch (err) {
    console.error('[updateUserProfile] 更新失败：', err);
    return { success: false, error: String(err.message || err) };
  }
};
