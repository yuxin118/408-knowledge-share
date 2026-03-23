import { getSystemMeasure } from '../../utils/system';
import { fetchSubjects } from '../../utils/cloud-db';
import { SUBJECT_FALLBACK, SUBJECT_UI } from '../../utils/subject-ui';

type HomeSubject = {
  id: string;
  name: string;
  enName: string;
  icon: string;
  color: string;
  bgColor: string;
};

Page({
  data: {
    headerPaddingTop: '24px',
    subjects: [] as HomeSubject[],
  },

  onLoad() {
    const { statusBarHeight } = getSystemMeasure();
    this.setData({ headerPaddingTop: `${statusBarHeight + 16}px` });
    this.loadSubjects();
  },

  async loadSubjects() {
    try {
      const rows = await fetchSubjects();
      if (rows.length === 0) {
        this.setData({ subjects: this.buildFallbackSubjects() });
        return;
      }
      const subjects: HomeSubject[] = rows.map((s) => {
        const ui = SUBJECT_UI[s.subject_id] || SUBJECT_UI.ds;
        return {
          id: s.subject_id,
          name: s.name,
          enName: s.enName || '',
          icon: ui.icon,
          color: ui.color,
          bgColor: ui.bgColor,
        };
      });
      this.setData({ subjects });
    } catch (err) {
      console.error('[home] fetchSubjects', err);
      this.setData({ subjects: this.buildFallbackSubjects() });
    }
  },

  buildFallbackSubjects(): HomeSubject[] {
    return (Object.keys(SUBJECT_FALLBACK) as Array<keyof typeof SUBJECT_FALLBACK>).map((key) => {
      const s = SUBJECT_FALLBACK[key];
      return {
        id: key,
        name: s.name,
        enName: s.enName,
        icon: s.icon,
        color: s.color,
        bgColor: s.bgColor,
      };
    });
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
  },

  onSubjectTap(e: WechatMiniprogram.TouchEvent) {
    const subjectId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/subject/subject?id=${subjectId}`,
    });
  },
})
