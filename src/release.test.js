import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apkUrl, versionOf } from './release.js'
import { APPS } from './apps.js'

const { apk } = APPS.find((a) => a.android).android
const asset = (name) => ({ name, browser_download_url: `u/${name}` })

test("Android : l'APK général, pas la variante armv7 ni le .sha256", () => {
  const json = {
    assets: ['Download-Together-Android-0.1.13-armv7.apk', 'Download-Together-Android-0.1.13.apk.sha256', 'Download-Together-Android-0.1.13.apk'].map(asset),
  }
  assert.equal(apkUrl(json, apk), 'u/Download-Together-Android-0.1.13.apk')
})

test('Lyrics Together : Android seul, APK publié reconnu', () => {
  const app = APPS.find((a) => a.id === 'lyrics-together')
  assert.equal(app.repo, undefined)
  assert.equal(apkUrl({ assets: [asset('Lyrics-Together-0.3.0.apk')] }, app.android.apk), 'u/Lyrics-Together-0.3.0.apk')
})

test('version lue depuis l’étiquette', () => {
  assert.equal(versionOf({ tag_name: 'android-v0.1.13' }), '0.1.13')
  assert.equal(versionOf({ tag_name: 'v2.3' }), '2.3')
})

test('réponse GitHub refusée : rien, le lien de secours reste', () => {
  assert.equal(versionOf({ message: 'rate limit' }), null)
  assert.equal(apkUrl(null, apk), null)
})
