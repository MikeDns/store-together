export const latestPage = (repo) => `https://github.com/${repo}/releases/latest`

export const versionOf = (json) => json?.tag_name?.replace(/^[^\d]*/, '') ?? null

// Lien direct de l'APK : la page des versions liste d'abord la variante armv7, qui n'est pas la bonne.
export const apkUrl = (json, pattern) => json?.assets?.find((a) => pattern.test(a.name))?.browser_download_url ?? null
