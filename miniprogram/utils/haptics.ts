export function triggerTapHaptic(level: 'light' | 'medium' | 'heavy' = 'light'): void {
  try {
    if (typeof wx !== 'undefined' && typeof wx.vibrateShort === 'function') {
      wx.vibrateShort({ type: level });
    }
  } catch {
    // ignore unsupported environments
  }
}

export function copyTextWithToast(text: string, toastTitle = '已复制到剪贴板'): void {
  if (!text) return;
  try {
    if (typeof wx !== 'undefined' && typeof wx.setClipboardData === 'function') {
      wx.setClipboardData({
        data: text,
        success: () => {
          wx.showToast({ title: toastTitle, icon: 'none', duration: 1600 });
        },
      });
      return;
    }
    if (typeof wx !== 'undefined' && typeof wx.showToast === 'function') {
      wx.showToast({ title: toastTitle, icon: 'none' });
    }
  } catch {
    // ignore
  }
}
