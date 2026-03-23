import { fetchKnowledgePointsByKpIds } from '../../utils/cloud-db';
import { getSystemMeasure } from '../../utils/system';
import { SUBJECT_SHORT, SUBJECT_THEME } from '../../utils/subject-ui';

interface FavoriteItem {
  kpId: string;
  name: string;
  subjectId: string;
  subjectShort: string;
  chapterId: string;
  chapterLabel: string;
  tagTheme: string;
}

Page({
  data: {
    navBarInsetPx: 0,
    favoriteItems: [] as FavoriteItem[],
  },

  onLoad() {
    const { navbarTotalHeight } = getSystemMeasure();
    this.setData({ navBarInsetPx: navbarTotalHeight });
  },

  onShow() {
    void this.loadFavorites();
  },

  async loadFavorites() {
    const app = getApp<IAppOption>();
    const favorites = app.globalData.favorites || [];
    if (favorites.length === 0) {
      this.setData({ favoriteItems: [] });
      return;
    }

    try {
      const kpDocs = await fetchKnowledgePointsByKpIds(favorites);
      const byKpId = new Map(kpDocs.map((k) => [k.kp_id, k]));

      const favoriteItems: FavoriteItem[] = favorites.map((kpId: string) => {
        const kp = byKpId.get(kpId);
        if (!kp) {
          return {
            kpId,
            name: kpId,
            subjectId: '',
            subjectShort: '',
            chapterId: '',
            chapterLabel: '',
            tagTheme: 'primary',
          };
        }
        const parts = kp.chapter_id.split('-');
        const chapterNum = parts.length > 1 ? parts[1] : '';
        const chapterName = kp.chapter_name || '';
        return {
          kpId: kp.kp_id,
          name: kp.name,
          subjectId: kp.subject_id,
          subjectShort: SUBJECT_SHORT[kp.subject_id] || kp.subject_name || kp.subject_id,
          chapterId: kp.chapter_id,
          chapterLabel: chapterNum
            ? `第${chapterNum}章 · ${chapterName}`
            : chapterName,
          tagTheme: SUBJECT_THEME[kp.subject_id] || 'primary',
        };
      });

      this.setData({ favoriteItems });
    } catch (err) {
      console.error('[favorites] load', err);
      wx.showToast({ title: '收藏列表加载失败', icon: 'none' });
      this.setData({ favoriteItems: [] });
    }
  },

  onNavBack() {
    wx.navigateBack();
  },

  onFavItemTap(e: WechatMiniprogram.TouchEvent) {
    const item = e.currentTarget.dataset.item as FavoriteItem;
    wx.navigateTo({
      url: `/pages/detail/detail?kpId=${item.kpId}`,
    });
  },
})
