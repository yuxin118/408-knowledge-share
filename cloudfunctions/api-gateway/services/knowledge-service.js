const cloud = require('wx-server-sdk');

const database = cloud.database();
const subjectsCollectionName = 'subjects';
const chaptersCollectionName = 'chapters';
const knowledgePointsCollectionName = 'knowledge_points';
const knowledgeContentsCollectionName = 'knowledge_contents';

function sortByOrder(list) {
  return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const PENDING_KNOWLEDGE_HINT_TEXT = '知识点还未更新，请先复习前面的内容哦！';

function pendingKnowledgeContentHtml() {
  const gapRpx = 32;
  const hint = escapeHtml(PENDING_KNOWLEDGE_HINT_TEXT);
  return `<div style="padding:48rpx 16rpx 32rpx;">
<p style="font-size:30rpx;color:#8B8B8B;line-height:1.85;text-align:center;text-indent:0;margin:${gapRpx}rpx 0;">${hint}</p>
</div>`;
}

async function resolveKnowledgeBlocksForView(blocks) {
  const contentBlocks = Array.isArray(blocks) ? blocks : [];
  const imageFileIds = [];
  for (const b of contentBlocks) {
    if (b && b.type === 'image' && typeof b.src === 'string' && b.src.startsWith('cloud://')) {
      imageFileIds.push(b.src);
    }
  }

  let urlMap = {};
  if (imageFileIds.length > 0) {
    const tempRes = await cloud.getTempFileURL({ fileList: imageFileIds });
    tempRes.fileList.forEach((item) => {
      if (item.tempFileURL && item.fileID) {
        urlMap[item.fileID] = item.tempFileURL;
      }
    });
  }

  const out = [];
  for (let blockIndex = 0; blockIndex < contentBlocks.length; blockIndex++) {
    const b = contentBlocks[blockIndex];
    if (!b || typeof b.type !== 'string') continue;

    if (b.type === 'heading') {
      const level = Math.min(3, Math.max(1, Number.isFinite(b.level) ? b.level : (b.level ?? 2)));
      out.push({
        type: 'heading',
        level,
        text: typeof b.content === 'string' ? b.content : '',
        ...(level === 2 ? { h2First: blockIndex === 0 } : {}),
      });
    } else if (b.type === 'paragraph') {
      out.push({ type: 'paragraph', text: typeof b.content === 'string' ? b.content : '' });
    } else if (b.type === 'image' && typeof b.src === 'string') {
      const src = b.src.startsWith('cloud://') ? urlMap[b.src] || b.src : b.src;
      out.push({ type: 'image', src });
    }
  }

  return out;
}

async function fetchSubjects() {
  const res = await database.collection(subjectsCollectionName).get();
  return sortByOrder(res.data || []);
}

async function fetchSubjectById(subjectId) {
  const res = await database.collection(subjectsCollectionName).where({ subject_id: subjectId }).limit(1).get();
  return (res.data && res.data[0]) || null;
}

async function fetchChaptersBySubjectId(subjectId) {
  const res = await database.collection(chaptersCollectionName).where({ subject_id: subjectId }).get();
  return sortByOrder(res.data || []);
}

async function fetchChapterById(chapterId) {
  const res = await database.collection(chaptersCollectionName).where({ chapter_id: chapterId }).limit(1).get();
  return (res.data && res.data[0]) || null;
}

async function fetchKnowledgePointsByChapterId(chapterId) {
  const res = await database.collection(knowledgePointsCollectionName).where({ chapter_id: chapterId }).get();
  return sortByOrder(res.data || []);
}

async function fetchKnowledgePointByKpId(kpId) {
  const res = await database.collection(knowledgePointsCollectionName).where({ kp_id: kpId }).limit(1).get();
  return (res.data && res.data[0]) || null;
}

async function fetchKnowledgePointsByKpIds(kpIds) {
  if (!Array.isArray(kpIds) || kpIds.length === 0) return [];
  const _ = database.command;
  const res = await database.collection(knowledgePointsCollectionName).where({ kp_id: _.in(kpIds) }).get();
  return res.data || [];
}

async function fetchKnowledgeContentByContentId(contentId) {
  const res = await database.collection(knowledgeContentsCollectionName).where({ content_id: contentId }).limit(1).get();
  if (!res.data || res.data.length === 0) return null;
  return res.data[0] || null;
}

module.exports = {
  fetchSubjects,
  fetchSubjectById,
  fetchChaptersBySubjectId,
  fetchChapterById,
  fetchKnowledgePointsByChapterId,
  fetchKnowledgePointByKpId,
  fetchKnowledgePointsByKpIds,
  fetchKnowledgeContentByContentId,
  resolveKnowledgeBlocksForView,
  pendingKnowledgeContentHtml,
};

