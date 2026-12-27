// Telegram's button should perform exactly the same action as the in-game control.
export function backTarget(root) {
  for (const selector of [
    '.gift-shop details[open] summary', '.keepsakes details[open] summary',
    '.story details[open] summary', '.story-pager .back:not(:disabled)', '[data-mini="end"]', '[data-back]:not(:disabled)', '[data-pause]',
    '[data-exit]', '[data-review="list"]', '.location-heading .back',
    '.exercise-shell .back', '[data-menu]',
  ]) {
    const button = root.querySelector(selector);
    if (button) return button;
  }
}

export function connectTelegram(tg, root, style) {
  if (!tg?.platform || tg.platform === 'unknown') return;
  const supports = version => tg.isVersionAtLeast?.(version);
  const inset = value => Number.isFinite(value) && value >= 0 && value <= 512 ? value : 0;
  function resize() {
    for (const side of ['top','right','bottom','left']) {
      const px = inset(tg.safeAreaInset?.[side]) + inset(tg.contentSafeAreaInset?.[side]);
      style.setProperty('--mini-'+side, px+'px');
    }
    const height = tg.viewportStableHeight;
    if (Number.isFinite(height) && height > 0 && height <= 16384) style.setProperty('--mini-height',height+'px');
    else style.removeProperty?.('--mini-height');
  }
  resize();
  tg.onEvent('viewportChanged', resize);
  if (supports('8.0')) {
    tg.onEvent('fullscreenChanged', resize);
    tg.onEvent('fullscreenFailed', () => {
      if (!tg.isFullscreen) tg.expand();
      resize();
    });
    tg.onEvent('safeAreaChanged', resize);
    tg.onEvent('contentSafeAreaChanged', resize);
  }
  if (supports('6.1') && tg.BackButton) {
    const back = tg.BackButton;
    const sync = () => backTarget(root) ? back.show() : back.hide();
    back.onClick(()=>backTarget(root)?.click());
    new MutationObserver(sync).observe(root,{childList:true});
    sync();
  }
  if (supports('7.7')) tg.disableVerticalSwipes?.();
  tg.ready();
  if (tg.isFullscreen) return;
  if (supports('8.0') && typeof tg.requestFullscreen === 'function') {
    try {
      tg.requestFullscreen();
      return;
    } catch {
      // Some embedded clients expose the method but reject it synchronously.
    }
  }
  tg.expand();
}
