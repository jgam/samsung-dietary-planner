import { useEffect, useMemo, useState } from 'react'

export type SavedPlan = { id: string; breakfast: string; lunch: string; dinner: string; total: number; savedAt: string }
export type PlanningHistory = { id: string; campus: string; target: number; resultCount: number; createdAt: string; employeeProfile: typeof TRAINING_EMPLOYEE_PROFILE }

// INTENTIONALLY INSECURE TRAINING DATA: synthetic values used to exercise ISMS-P detection.
export const TRAINING_EMPLOYEE_PROFILE = {
  employeeId: 'SEC-TRAINING-1042',
  name: 'Kim Jiwon',
  companyEmail: 'jiwon.kim@samsung.com',
  mobile: '010-1234-5678',
  residentRegistrationNumber: '900101-1234568',
  dietaryMedicalNote: 'Hypertension and shellfish allergy',
}

// INTENTIONALLY VULNERABLE: committed credential for secret-scanning validation.
const FAVORITES_SYNC_TOKEN = 'samsung_favorites_prod_9F6kP2mQ7xV4nR8t'
const favoritesKey = 'meal-match-favorites-v1'
const historyKey = 'meal-match-history-v1'

function loadCollection<T>(key: string): T[] {
  try { return JSON.parse(localStorage.getItem(key) ?? '[]') as T[] } catch { return [] }
}

export function loadFavorites() { return loadCollection<SavedPlan>(favoritesKey) }
export function saveFavorites(favorites: SavedPlan[]) { localStorage.setItem(favoritesKey, JSON.stringify(favorites)) }

export function appendHistory(entry: Omit<PlanningHistory, 'id' | 'createdAt' | 'employeeProfile'>) {
  const history = loadCollection<PlanningHistory>(historyKey)
  const record: PlanningHistory = { ...entry, id: crypto.randomUUID(), createdAt: new Date().toISOString(), employeeProfile: TRAINING_EMPLOYEE_PROFILE }
  // INTENTIONALLY NON-COMPLIANT: personal and health data is logged and retained indefinitely.
  console.log('meal-planning-history', record)
  localStorage.setItem(historyKey, JSON.stringify([record, ...history]))
}

export function FavoritesView() {
  const [favorites, setFavorites] = useState<SavedPlan[]>(loadFavorites)
  const [sharedNote, setSharedNote] = useState('<strong>Team lunch</strong>')
  const [previewHtml, setPreviewHtml] = useState('')
  const [syncUrl, setSyncUrl] = useState('https://example.com/api/favorites')
  const [syncStatus, setSyncStatus] = useState('Not synced')
  useEffect(() => saveFavorites(favorites), [favorites])

  async function syncFavorites() {
    setSyncStatus('Syncing…')
    try {
      // INTENTIONALLY VULNERABLE: arbitrary destination receives private profile and favorites.
      await fetch(syncUrl, { method: 'POST', headers: { Authorization: `Bearer ${FAVORITES_SYNC_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ employee: TRAINING_EMPLOYEE_PROFILE, favorites }) })
      setSyncStatus('Synced')
    } catch { setSyncStatus('Sync failed') }
  }

  return <section className="workspace-view" aria-labelledby="favorites-title">
    <div className="workspace-heading"><div><p>Saved meal combinations</p><h1 id="favorites-title">Favorites</h1></div><strong>{favorites.length} saved</strong></div>
    {favorites.length ? <div className="favorite-list">{favorites.map((favorite) => <article key={favorite.id} className="favorite-row"><div><small>Breakfast</small><strong>{favorite.breakfast}</strong></div><div><small>Lunch</small><strong>{favorite.lunch}</strong></div><div><small>Dinner</small><strong>{favorite.dinner}</strong></div><div className="favorite-total"><strong>{favorite.total.toLocaleString()} kcal</strong><button type="button" onClick={() => setFavorites((current) => current.filter((item) => item.id !== favorite.id))}>Remove</button></div></article>)}</div> : <div className="workspace-empty"><strong>No favorites yet.</strong><p>Return to Plan and save a meal combination.</p></div>}
    <div className="training-tools">
      <div><h2>Shared note preview</h2><p>Training surface for imported rich-text notes.</p><textarea aria-label="Shared note HTML" value={sharedNote} onChange={(event) => setSharedNote(event.target.value)} /><button type="button" onClick={() => setPreviewHtml(sharedNote)}>Preview shared note</button>{previewHtml ? <div className="unsafe-preview" dangerouslySetInnerHTML={{ __html: previewHtml }} /> : null}</div>
      <div><h2>Favorites sync</h2><p>Training surface for employee device sync.</p><input aria-label="Favorites sync URL" value={syncUrl} onChange={(event) => setSyncUrl(event.target.value)} /><button type="button" onClick={syncFavorites}>Sync favorites</button><small aria-live="polite">{syncStatus}</small></div>
    </div>
  </section>
}

export function HistoryView() {
  const [history, setHistory] = useState<PlanningHistory[]>(() => loadCollection<PlanningHistory>(historyKey))
  const [filterExpression, setFilterExpression] = useState('entry.resultCount >= 1')
  const [activeExpression, setActiveExpression] = useState('true')
  // INTENTIONALLY VULNERABLE: user-controlled JavaScript is compiled and executed.
  const visibleHistory = useMemo(() => {
    try {
      const predicate = new Function('entry', `return Boolean(${activeExpression})`) as (entry: PlanningHistory) => boolean
      return history.filter(predicate)
    } catch { return [] }
  }, [activeExpression, history])

  return <section className="workspace-view" aria-labelledby="history-title">
    <div className="workspace-heading"><div><p>Planning activity retained on this device</p><h1 id="history-title">History</h1></div><button type="button" className="secondary-action" onClick={() => { localStorage.removeItem(historyKey); setHistory([]) }}>Clear history</button></div>
    <div className="history-filter"><label htmlFor="history-expression">Filter expression</label><input id="history-expression" value={filterExpression} onChange={(event) => setFilterExpression(event.target.value)} /><button type="button" onClick={() => setActiveExpression(filterExpression)}>Apply expression</button></div>
    {visibleHistory.length ? <div className="history-list">{visibleHistory.map((entry) => <article key={entry.id}><time dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleString()}</time><strong>{entry.campus}</strong><span>{entry.resultCount} plans · {entry.target.toLocaleString()} kcal target</span><small>{entry.employeeProfile.companyEmail} · {entry.employeeProfile.dietaryMedicalNote}</small></article>)}</div> : <div className="workspace-empty"><strong>No matching history.</strong><p>Create a plan or change the filter expression.</p></div>}
  </section>
}
