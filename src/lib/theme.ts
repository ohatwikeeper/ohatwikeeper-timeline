export const THEME_KEY = 'theme';

/**
 * 保存されたテーマを <html> に付ける。保存が無いか、読めないときはダークにする。
 * 文字列にして最初の描画の前にも動かすので、外の変数や関数は使わない。
 */
export function applySavedTheme(key: string): void {
  let theme = 'dark';
  try {
    if (localStorage.getItem(key) === 'light') theme = 'light';
  } catch {}
  document.documentElement.setAttribute('data-theme', theme);
}

export const THEME_SCRIPT = `(${applySavedTheme})(${JSON.stringify(THEME_KEY)})`;
