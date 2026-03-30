import { requestApi } from '@/utils/request';

export function fetchSubjects() {
  return requestApi({
    pathname: '/knowledge/subjects',
    method: 'GET',
  });
}

export function fetchChaptersBySubjectId(subjectId) {
  return requestApi({
    pathname: `/knowledge/chapters?subjectId=${encodeURIComponent(String(subjectId))}`,
    method: 'GET',
  });
}

export function fetchPointsByChapterId(chapterId) {
  return requestApi({
    pathname: `/knowledge/points?chapterId=${encodeURIComponent(String(chapterId))}`,
    method: 'GET',
  });
}

export function fetchPointDetail({ kpId, kpIndexHint }) {
  const kpIndexHintPart =
    kpIndexHint === undefined || kpIndexHint === null
      ? ''
      : `&kpIndexHint=${encodeURIComponent(String(kpIndexHint))}`;
  return requestApi({
    pathname: `/knowledge/point-detail?kpId=${encodeURIComponent(String(kpId))}${kpIndexHintPart}`,
    method: 'GET',
  });
}

export function fetchKnowledgePointsByKpIds(kpIds) {
  const list = Array.isArray(kpIds) ? kpIds.filter((x) => x) : [];
  if (list.length === 0) {
    return Promise.resolve([]);
  }
  const kpIdsParam = list.map((x) => encodeURIComponent(String(x))).join(',');
  return requestApi({
    pathname: `/knowledge/points-by-kp-ids?kpIds=${kpIdsParam}`,
    method: 'GET',
  });
}
