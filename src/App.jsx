import { useEffect, useState } from 'react'
import { APPS } from './apps.js'
import { apkUrl, latestPage, versionOf } from './release.js'

const isAndroid = /android/i.test(navigator.userAgent)

// L'API GitHub limite à 60 appels par heure et par visiteur ; au-delà, la version n'est plus affichée.
function useLatest(repo) {
  const [json, setJson] = useState(null)
  useEffect(() => {
    if (!repo) return
    fetch(`https://api.github.com/repos/${repo}/releases/latest`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setJson)
      .catch(() => {})
  }, [repo])
  return json
}

function OpenButton({ app }) {
  const [missed, setMissed] = useState(false)
  // Une page web ne peut pas savoir si l'appli est installée : si elle garde le focus, rien ne s'est ouvert.
  const watch = () => {
    setMissed(false)
    const timer = setTimeout(() => setMissed(true), 2000)
    window.addEventListener('blur', () => clearTimeout(timer), { once: true })
  }
  return (
    <>
      <a className="btn btn-line" href={app.protocol} onClick={watch}>Ouvrir l’application</a>
      <p className="hint" role="status">
        {missed && `Rien ne s’est ouvert ? Installez ou mettez à jour ${app.name} avec le bouton Télécharger.`}
      </p>
    </>
  )
}

function Product({ app }) {
  const windows = useLatest(app.repo)
  const android = useLatest(app.android?.repo)
  const links = app.repo ? [{ label: 'Windows', href: app.download, version: versionOf(windows) }] : []
  if (app.android) {
    links.push({
      label: 'Android',
      href: apkUrl(android, app.android.apk) ?? latestPage(app.android.repo),
      version: versionOf(android),
    })
    if (isAndroid) links.reverse() // la plateforme du visiteur d'abord
  }

  return (
    <article className="product" id={app.id} style={{ '--app': app.color }}>
      <div className="stage">
        {app.shot ? (
          <img className="shot" {...app.shot} loading="lazy" decoding="async" />
        ) : (
          <img className="emblem" src={app.icon} alt="" width="112" height="112" loading="lazy" />
        )}
      </div>
      <div className="info">
        <div className="title">
          <img src={app.icon} alt="" width="52" height="52" />
          <h2>{app.name}</h2>
        </div>
        <p className="summary">{app.summary}</p>
        <ul>
          {app.highlights.map((h) => <li key={h}>{h}</li>)}
        </ul>
        <div className="actions">
          {links.map(({ label, href }, i) => (
            <a key={label} className={i === 0 ? 'btn btn-solid' : 'btn btn-line'} href={href}>
              Télécharger pour {label}
            </a>
          ))}
          {app.protocol && !isAndroid && <OpenButton app={app} />}
        </div>
        <p className="meta">
          {links.map(({ label, version }) => version && <span key={label}>{label} : version {version}</span>)}
          <a href={app.page.href}>{app.page.label}</a>
        </p>
      </div>
    </article>
  )
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#apps">Aller aux applications</a>
      <header className="hero">
        <div className="w">
          <div className="nav">
            <a className="brand" href="/"><img src="/favicon.svg" alt="" width="30" height="30" />Store Together</a>
            <a href="https://mikedansou.me/contact/">Contact</a>
          </div>
          <h1>Mes applications, toujours dans leur dernière version.</h1>
          <p>Gratuites et sans compte. Choisissez, téléchargez, installez.</p>
          <nav className="shelf" aria-label="Applications">
            {APPS.map((a) => (
              <a key={a.id} href={`#${a.id}`}>
                <img src={a.icon} alt="" width="48" height="48" />
                <span><strong>{a.name}</strong>{[a.repo && 'Windows', a.android && 'Android'].filter(Boolean).join(' et ')}</span>
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="w" id="apps">
        {APPS.map((a) => <Product key={a.id} app={a} />)}
      </main>

      <footer className="w">
        <p>© 2026 Mike Dansou</p>
        <a href="https://mikedansou.me/">mikedansou.me</a>
      </footer>
    </>
  )
}
