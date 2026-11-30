export function isGameInstalled(game: { installed?: boolean; downloadId?: string }): boolean {
  return Boolean(game.installed || game.downloadId);
}
