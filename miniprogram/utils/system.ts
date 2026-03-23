/**
 * 设备适配工具 — 统一获取系统信息，解决不同机型导航栏/安全区高度差异
 * TDesign Navbar 内容区固定 44px，加上 statusBarHeight 为完整导航栏高度
 */

const NAVBAR_CONTENT_HEIGHT_PX = 44;

interface SystemMeasure {
  windowWidth: number;
  windowHeight: number;
  statusBarHeight: number;
  navbarTotalHeight: number;
  safeAreaBottom: number;
  rpxRatio: number; // 1rpx = rpxRatio px
}

let _cache: SystemMeasure | null = null;

export function getSystemMeasure(): SystemMeasure {
  if (_cache) return _cache;

  const sys = wx.getSystemInfoSync();
  const statusBarHeight = sys.statusBarHeight ?? 20;
  const safeAreaBottom =
    sys.safeArea ? sys.screenHeight - sys.safeArea.bottom : 0;

  _cache = {
    windowWidth: sys.windowWidth,
    windowHeight: sys.windowHeight,
    statusBarHeight,
    navbarTotalHeight: statusBarHeight + NAVBAR_CONTENT_HEIGHT_PX,
    safeAreaBottom,
    rpxRatio: sys.windowWidth / 750,
  };
  return _cache;
}

/**
 * 将 rpx 转换为 px
 */
export function rpxToPx(rpx: number): number {
  return rpx * getSystemMeasure().rpxRatio;
}

/**
 * 计算带 t-navbar 页面的 scroll-view 高度（px）
 * @param extraPx 除导航栏之外额外要减去的高度（px），例如子标题区域高度
 */
export function getNavPageScrollHeight(extraPx = 0): number {
  const m = getSystemMeasure();
  return m.windowHeight - m.navbarTotalHeight - extraPx;
}

/**
 * 计算首页（自定义 header）的 scroll-view 高度（px）
 * @param headerRpx 自定义 header 的 rpx 高度（不含状态栏）
 */
export function getHomeScrollHeight(headerRpx: number): number {
  const m = getSystemMeasure();
  const headerPx = m.statusBarHeight + rpxToPx(headerRpx);
  return m.windowHeight - headerPx;
}
