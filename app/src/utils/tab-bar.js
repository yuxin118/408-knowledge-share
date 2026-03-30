/** 与 components/custom-tab-bar 主内容区高度一致（rpx），修改底栏时需同步 */
export const TAB_BAR_CONTENT_RPX = 110;

/**
 * 底栏占用总高度（px）：内容区 + 底部安全区（刘海屏、Home 指示条等）
 * @param sys uni.getSystemInfoSync() 返回值
 */
export function getTabBarTotalHeightPx(sys) {
  const rpxRatio = sys.screenWidth / 750;
  const corePx = Math.ceil(TAB_BAR_CONTENT_RPX * rpxRatio);
  const safeBottom =
    sys.safeAreaInsets && typeof sys.safeAreaInsets.bottom === 'number'
      ? sys.safeAreaInsets.bottom
      : 0;
  return corePx + safeBottom;
}
