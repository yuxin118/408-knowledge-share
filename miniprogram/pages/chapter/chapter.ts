import {
  PENDING_KNOWLEDGE_HINT_TEXT,
  fetchChapterById,
  fetchKnowledgePointsByChapterId,
} from '../../utils/cloud-db';
import { getSystemMeasure } from '../../utils/system';
import { SUBJECT_UI } from '../../utils/subject-ui';

Page({
  data: {
    navBarInsetPx: 0,
    subjectId: '',
    subjectName: '',
    subjectColor: '',
    subjectBgColor: '',
    chapterId: '',
    chapterName: '',
    chapterNum: 0,
    knowledgePoints: [] as { kp_id: string; name: string; content_id: string }[],
    emptyHintText: PENDING_KNOWLEDGE_HINT_TEXT,
  },

  async onLoad(options: Record<string, string>) {
    const { navbarTotalHeight } = getSystemMeasure();
    this.setData({ navBarInsetPx: navbarTotalHeight });

    const subjectId = options.subjectId || 'ds';
    const chapterId = options.chapterId || '';
    const chapterIndex = parseInt(options.chapterIndex || '0', 10);

    const colors = SUBJECT_UI[subjectId] || SUBJECT_UI.ds;

    wx.showLoading({ title: '加载中' });
    try {
      const [chapterDoc, kps] = await Promise.all([
        fetchChapterById(chapterId),
        fetchKnowledgePointsByChapterId(chapterId),
      ]);

      const chapterNum =
        chapterDoc?.chapter_number ??
        (chapterId.includes('-') ? parseInt(chapterId.split('-')[1] || '1', 10) : chapterIndex + 1);

      this.setData({
        subjectId,
        subjectName: chapterDoc?.subject_name || '',
        subjectColor: colors.color,
        subjectBgColor: colors.bgColor,
        chapterId,
        chapterName: chapterDoc?.name || '章节',
        chapterNum,
        knowledgePoints: kps.map((kp) => ({
          kp_id: kp.kp_id,
          name: kp.name,
          content_id: kp.content_id,
        })),
      });
    } catch (err) {
      console.error('[chapter] load', err);
      wx.showToast({ title: '知识点加载失败', icon: 'none' });
      this.setData({
        subjectId,
        subjectColor: colors.color,
        subjectBgColor: colors.bgColor,
        chapterId,
        chapterName: '章节',
        chapterNum: chapterIndex + 1,
        knowledgePoints: [],
      });
    } finally {
      wx.hideLoading();
    }
  },

  onNavBack() {
    wx.navigateBack();
  },

  onKnowledgeTap(e: WechatMiniprogram.TouchEvent) {
    const kpId = e.currentTarget.dataset.kpId as string;
    const kpIndex = e.currentTarget.dataset.index as number;
    const { subjectId, chapterId } = this.data;
    wx.navigateTo({
      url: `/pages/detail/detail?subjectId=${subjectId}&chapterId=${chapterId}&kpId=${kpId}&kpIndex=${kpIndex}`,
    });
  },
})
