const NAVBAR_CONTENT_HEIGHT_PX = 44;

let cache = null;

export function getSystemMeasure() {
  if (cache) return cache;
  const sys = uni.getSystemInfoSync();
  const statusBarHeight = sys.statusBarHeight ?? 20;
  const safeAreaBottom = sys.safeArea ? sys.screenHeight - sys.safeArea.bottom : 0;
  cache = {
    windowWidth: sys.windowWidth,
    windowHeight: sys.windowHeight,
    statusBarHeight,
    navbarTotalHeight: statusBarHeight + NAVBAR_CONTENT_HEIGHT_PX,
    safeAreaBottom,
    rpxRatio: sys.windowWidth / 750,
  };
  return cache;
}
