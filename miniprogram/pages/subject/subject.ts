import { fetchChaptersBySubjectId, fetchSubjectById } from '../../utils/cloud-db';
import { getSystemMeasure } from '../../utils/system';
import { SUBJECT_FALLBACK, SUBJECT_UI } from '../../utils/subject-ui';

Page({
  data: {
    navBarInsetPx: 0,
    subjectId: '',
    subjectName: '',
    subjectEnName: '',
    subjectIcon: '',
    subjectColor: '',
    subjectBgColor: '',
    chapters: [] as { id: string; name: string }[],
  },

  async onLoad(options: Record<string, string>) {
    const { navbarTotalHeight } = getSystemMeasure();
    this.setData({ navBarInsetPx: navbarTotalHeight });

    const subjectId = options.id || 'ds';
    const ui = SUBJECT_UI[subjectId] || SUBJECT_UI.ds;
    const fb = SUBJECT_FALLBACK[subjectId];

    wx.showLoading({ title: '加载中' });
    try {
      const [subjectDoc, chapters] = await Promise.all([
        fetchSubjectById(subjectId),
        fetchChaptersBySubjectId(subjectId),
      ]);

      this.setData({
        subjectId,
        subjectName: subjectDoc?.name || fb?.name || subjectId,
        subjectEnName: subjectDoc?.enName || fb?.enName || '',
        subjectIcon: ui.icon,
        subjectColor: ui.color,
        subjectBgColor: ui.bgColor,
        chapters: chapters.map((c) => ({ id: c.chapter_id, name: c.name })),
      });
    } catch (err) {
      console.error('[subject] load', err);
      wx.showToast({ title: '章节加载失败', icon: 'none' });
      this.setData({
        subjectId,
        subjectName: fb?.name || subjectId,
        subjectEnName: fb?.enName || '',
        subjectIcon: ui.icon,
        subjectColor: ui.color,
        subjectBgColor: ui.bgColor,
        chapters: [],
      });
    } finally {
      wx.hideLoading();
    }
  },

  onNavBack() {
    wx.navigateBack();
  },

  onChapterTap(e: WechatMiniprogram.TouchEvent) {
    const chapterId = e.currentTarget.dataset.chapterId;
    const chapterIndex = e.currentTarget.dataset.chapterIndex;
    const { subjectId } = this.data;
    wx.navigateTo({
      url: `/pages/chapter/chapter?subjectId=${subjectId}&chapterId=${chapterId}&chapterIndex=${chapterIndex}`,
    });
  },
})
