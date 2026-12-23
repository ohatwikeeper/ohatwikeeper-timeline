/** HTTP エラーは例外にして、画面側で失敗として扱えるようにする。 */
export async function fetcher(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
