import Toast from 'tdesign-miniprogram/toast/index';
import {
  fetchKnowledgeContentByContentId,
  fetchKnowledgePointsByChapterId,
  fetchKnowledgePointByKpId,
  pendingKnowledgeContentHtml,
  resolveKnowledgeBlocksForView,
  type ViewContentBlock,
} from '../../utils/cloud-db';
import { getSystemMeasure } from '../../utils/system';

type KpRow = { kp_id: string; name: string; content_id: string };

type ContentViewState = {
  renderMode: 'blocks' | 'pending';
  contentHtml: string;
  contentBlocks: ViewContentBlock[];
  contentImageUrls: string[];
};

Page({
  data: {
    subjectId: '',
    subjectName: '',
    chapterId: '',
    chapterName: '',
    chapterNum: 0,
    kpId: '',
    knowledgeName: '',
    kpIndex: 0,
    renderMode: 'pending' as 'blocks' | 'pending',
    contentHtml: '',
    contentBlocks: [] as ViewContentBlock[],
    contentImageUrls: [] as string[],
    navBarInsetPx: 0,
    isFavorited: false,
    hasPrev: false,
    hasNext: false,
    showLoginDialog: false,
    knowledgeList: [] as KpRow[],
  },

  onLoad(options: Record<string, string>) {
    const { navbarTotalHeight } = getSystemMeasure();
    this.setData({ navBarInsetPx: navbarTotalHeight });

    const kpId = options.kpId || '';
    const kpIndexHint = parseInt(options.kpIndex || '-1', 10);

    if (!kpId) {
      wx.showToast({ title: '缺少知识点参数', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '加载中' });
    void this.loadByKpId(kpId, kpIndexHint)
      .catch((err) => {
        console.error('[detail] onLoad', err);
        wx.showToast({ title: '加载失败', icon: 'none' });
      })
      .finally(() => {
        wx.hideLoading();
      });
  },

  async buildContentState(contentId: string): Promise<ContentViewState> {
    const doc = await fetchKnowledgeContentByContentId(contentId);
    if (!doc || !doc.blocks?.length) {
      return {
        renderMode: 'pending',
        contentHtml: pendingKnowledgeContentHtml(),
        contentBlocks: [],
        contentImageUrls: [],
      };
    }
    const contentBlocks = await resolveKnowledgeBlocksForView(doc.blocks);
    if (contentBlocks.length === 0) {
      return {
        renderMode: 'pending',
        contentHtml: pendingKnowledgeContentHtml(),
        contentBlocks: [],
        contentImageUrls: [],
      };
    }
    const contentImageUrls = contentBlocks
      .filter((b): b is ViewContentBlock & { type: 'image' } => b.type === 'image')
      .map((b) => b.src);
    return {
      renderMode: 'blocks',
      contentHtml: '',
      contentBlocks,
      contentImageUrls,
    };
  },

  async loadByKpId(kpId: string, kpIndexHint: number) {
    const kpDoc = await fetchKnowledgePointByKpId(kpId);
    if (!kpDoc) {
      wx.showToast({ title: '知识点不存在', icon: 'none' });
      return;
    }

    const subjectId = kpDoc.subject_id;
    const chapterId = kpDoc.chapter_id;
    const list = await fetchKnowledgePointsByChapterId(chapterId);
    const rows: KpRow[] = list.map((k) => ({
      kp_id: k.kp_id,
      name: k.name,
      content_id: k.content_id,
    }));

    if (rows.length === 0) {
      wx.showToast({ title: '本章暂无知识点', icon: 'none' });
      return;
    }

    let kIndex = rows.findIndex((r) => r.kp_id === kpId);
    if (kIndex < 0) kIndex = 0;
    if (
      kpIndexHint >= 0 &&
      kpIndexHint < rows.length &&
      rows[kpIndexHint].kp_id === kpId
    ) {
      kIndex = kpIndexHint;
    }

    const current = rows[kIndex];
    const subjectName = kpDoc.subject_name || '';
    const chapterName = kpDoc.chapter_name || '';
    const chapterParts = chapterId.split('-');
    const chapterNum =
      chapterParts.length > 1 ? parseInt(chapterParts[1] || '1', 10) : 1;

    const contentState = await this.buildContentState(current.content_id);

    const app = getApp<IAppOption>();
    const isFavorited = app.isFavorited(current.kp_id);

    this.setData({
      subjectId,
      subjectName,
      chapterId,
      chapterName,
      chapterNum,
      kpId: current.kp_id,
      knowledgeName: current.name,
      kpIndex: kIndex,
      ...contentState,
      isFavorited,
      hasPrev: kIndex > 0,
      hasNext: kIndex < rows.length - 1,
      knowledgeList: rows,
    });
  },

  onNavBack() {
    wx.navigateBack();
  },

  onPreviewContentImage(e: WechatMiniprogram.TouchEvent) {
    const current = e.currentTarget.dataset.src as string | undefined;
    const urls = this.data.contentImageUrls;
    if (!current) return;
    wx.previewImage({
      current,
      urls: urls.length > 0 ? urls : [current],
    });
  },

  onToggleFavorite() {
    const app = getApp<IAppOption>();
    if (!app.globalData.isLoggedIn) {
      this.setData({ showLoginDialog: true });
      return;
    }

    const success = app.toggleFavorite(this.data.kpId);
    if (success) {
      const isFavorited = app.isFavorited(this.data.kpId);
      this.setData({ isFavorited });
      Toast({
        context: this,
        selector: '#t-toast',
        message: isFavorited ? '已收藏' : '已取消收藏',
        duration: 1500,
      });
    }
  },

  onGoLogin() {
    this.setData({ showLoginDialog: false });
    wx.switchTab({ url: '/pages/profile/profile' });
  },

  onCancelLogin() {
    this.setData({ showLoginDialog: false });
  },

  onPrevKnowledge() {
    if (!this.data.hasPrev) return;
    void this.switchKnowledge(this.data.kpIndex - 1);
  },

  onNextKnowledge() {
    if (!this.data.hasNext) return;
    void this.switchKnowledge(this.data.kpIndex + 1);
  },

  async switchKnowledge(newIndex: number) {
    const { knowledgeList } = this.data;
    if (newIndex < 0 || newIndex >= knowledgeList.length) return;

    const next = knowledgeList[newIndex];
    wx.showLoading({ title: '加载中', mask: true });
    try {
      const contentState = await this.buildContentState(next.content_id);
      const app = getApp<IAppOption>();
      const isFavorited = app.isFavorited(next.kp_id);

      this.setData({
        kpId: next.kp_id,
        knowledgeName: next.name,
        kpIndex: newIndex,
        ...contentState,
        isFavorited,
        hasPrev: newIndex > 0,
        hasNext: newIndex < knowledgeList.length - 1,
      });

      wx.pageScrollTo({ scrollTop: 0, duration: 200 });
    } catch (err) {
      console.error('[detail] switchKnowledge', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },
})
