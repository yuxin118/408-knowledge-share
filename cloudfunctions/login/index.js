// 云函数：login
// 职责：通过云调用自动获取 openId，查询或创建用户记录，返回用户信息
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const USERS_COLLECTION = 'users';

/**
 * @param {object} event - 云函数参数（小程序端无需传参，openId 由云自动注入）
 */
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();

  if (!OPENID) {
    return { success: false, error: 'OPENID 获取失败，请检查云环境配置' };
  }

  try {
    const snapshot = await db
      .collection(USERS_COLLECTION)
      .where({ openId: OPENID })
      .limit(1)
      .get();

    if (snapshot.data.length === 0) {
      // 新用户：创建记录
      await db.collection(USERS_COLLECTION).add({
        data: {
          openId: OPENID,
          nickName: '',
          avatarUrl: '',
          favorites: [],
          createTime: db.serverDate(),
          updateTime: db.serverDate(),
        },
      });

      return {
        success: true,
        isNew: true,
        openId: OPENID,
        userInfo: null,
        favorites: [],
      };
    }

    // 已有用户：返回现有信息
    const user = snapshot.data[0];
    return {
      success: true,
      isNew: false,
      openId: OPENID,
      userInfo: {
        nickName: user.nickName || '',
        avatarUrl: user.avatarUrl || '',
      },
      favorites: user.favorites || [],
    };
  } catch (err) {
    console.error('[login] 数据库操作失败：', err);
    return { success: false, error: String(err.message || err) };
  }
};
