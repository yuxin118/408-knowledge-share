import { requestApi } from 'src/utils/request';

export function fetchSubjects() {
  return requestApi({
    pathname: '/knowledge/subjects',
    method: 'GET',
    requiresAuth: false,
  });
}

export function fetchChaptersBySubjectId(subjectId) {
  return requestApi({
    pathname: `/knowledge/chapters?subjectId=${encodeURIComponent(String(subjectId))}`,
    method: 'GET',
    requiresAuth: false,
  });
}

export function fetchPointsByChapterId(chapterId) {
  return requestApi({
    pathname: `/knowledge/points?chapterId=${encodeURIComponent(String(chapterId))}`,
    method: 'GET',
    requiresAuth: false,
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
    requiresAuth: false,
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
    requiresAuth: false,
  });
}
