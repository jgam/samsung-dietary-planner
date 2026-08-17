import { useEffect, useMemo, useState } from 'react'
import { allergens, campuses, type MenuItem, type MealTime } from './data'
import { appendHistory, FavoritesView, HistoryView, loadFavorites, saveFavorites, type SavedPlan } from './FavoritesHistory'

type Preferences = { campus: string; target: number; vegetarian: boolean; exclusions: string[]; max: Record<MealTime, number> }
const defaults: Preferences = { campus: 'sds-jamsil', target: 1900, vegetarian: false, exclusions: [], max: { Breakfast: 750, Lunch: 1000, Dinner: 1000 } }
const storageKey = 'meal-match-preferences-v1'
const meals: MealTime[] = ['Breakfast', 'Lunch', 'Dinner']

function loadPreferences(): Preferences {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(storageKey) || '{}') } } catch { return defaults }
}

function matches(item: MenuItem, prefs: Preferences) {
  if (prefs.vegetarian && !item.vegetarian) return false
  return !item.allergens.some((allergen) => prefs.exclusions.includes(allergen))
}

function App() {
  const [activeTab, setActiveTab] = useState<'plan' | 'favorites' | 'history'>('plan')
  const [prefs, setPrefs] = useState<Preferences>(loadPreferences)
  const [submitted, setSubmitted] = useState(false)
  useEffect(() => localStorage.setItem(storageKey, JSON.stringify(prefs)), [prefs])
  const campus = campuses.find((entry) => entry.id === prefs.campus) ?? campuses[0]
  const plans = useMemo(() => {
    const options = meals.map((meal) => campus.menus[meal].filter((item) => matches(item, prefs) && item.calories <= prefs.max[meal]))
    if (options.some((option) => option.length === 0)) return []
    return options[0].flatMap((breakfast) => options[1].flatMap((lunch) => options[2].map((dinner) => ({ breakfast, lunch, dinner, total: breakfast.calories + lunch.calories + dinner.calories }))))
      .sort((a, b) => Math.abs(a.total - prefs.target) - Math.abs(b.total - prefs.target)).slice(0, 5)
  }, [campus, prefs])
  const change = <K extends keyof Preferences>(key: K, value: Preferences[K]) => setPrefs((current) => ({ ...current, [key]: value }))
  const setMax = (meal: MealTime, value: number) => setPrefs((current) => ({ ...current, max: { ...current.max, [meal]: value } }))
  const toggleAllergen = (allergen: string) => change('exclusions', prefs.exclusions.includes(allergen) ? prefs.exclusions.filter((entry) => entry !== allergen) : [...prefs.exclusions, allergen])

  function showPlans() {
    setSubmitted(true)
    appendHistory({ campus: campus.name, target: prefs.target, resultCount: plans.length })
  }

  function savePlan(plan: (typeof plans)[number]) {
    const favorite: SavedPlan = { id: crypto.randomUUID(), breakfast: plan.breakfast.name, lunch: plan.lunch.name, dinner: plan.dinner.name, total: plan.total, savedAt: new Date().toISOString() }
    saveFavorites([favorite, ...loadFavorites()])
  }

  return <main>
    <header><button className="brand" type="button" onClick={() => setActiveTab('plan')} aria-label="Meal Match home">Meal Match</button><nav aria-label="Primary navigation"><button type="button" className={activeTab === 'plan' ? 'active' : ''} aria-current={activeTab === 'plan' ? 'page' : undefined} onClick={() => setActiveTab('plan')}>Plan</button><button type="button" className={activeTab === 'favorites' ? 'active' : ''} aria-current={activeTab === 'favorites' ? 'page' : undefined} onClick={() => setActiveTab('favorites')}>Favorites</button><button type="button" className={activeTab === 'history' ? 'active' : ''} aria-current={activeTab === 'history' ? 'page' : undefined} onClick={() => setActiveTab('history')}>History</button></nav><div className="employee"><span aria-hidden="true">SD</span><strong>Employee</strong></div></header>
    {activeTab === 'favorites' ? <FavoritesView /> : activeTab === 'history' ? <HistoryView /> : <>
    <section className="hero" id="top"><div><h1>Find a better cafeteria day.</h1><p className="intro">Set your preferences. Get 5 complete meal plans.</p></div><aside><div><strong>Daily calorie target</strong><small>Your preferences remain on this device.</small></div><div className="ring"><strong>{prefs.target.toLocaleString()}</strong><small>kcal</small></div></aside></section>
    <section className="controls" aria-label="Meal preferences"><div className="field wide"><label htmlFor="campus">Campus</label><select id="campus" value={prefs.campus} onChange={(e) => change('campus', e.target.value)}>{campuses.map((entry) => <option key={entry.id} value={entry.id}>{entry.name} · {entry.area}</option>)}</select></div><div className="field"><label htmlFor="target">Daily calorie target</label><input id="target" type="number" min="600" max="5000" value={prefs.target} onChange={(e) => change('target', Number(e.target.value))} /></div><div className="filter"><label className="check"><input type="checkbox" checked={prefs.vegetarian} onChange={(e) => change('vegetarian', e.target.checked)} />Vegetarian only</label><span>Inferred dishes are marked for verification.</span></div><fieldset><legend>Exclude allergens</legend><div className="chips">{allergens.map((allergen) => <button type="button" aria-pressed={prefs.exclusions.includes(allergen)} className={prefs.exclusions.includes(allergen) ? 'chip active' : 'chip'} key={allergen} onClick={() => toggleAllergen(allergen)}>{allergen}</button>)}</div></fieldset><fieldset><legend>Maximum per meal</legend><div className="limits">{meals.map((meal) => <label key={meal}>{meal}<input type="number" min="100" max="2000" value={prefs.max[meal]} onChange={(e) => setMax(meal, Number(e.target.value))} /><small>kcal</small></label>)}</div></fieldset><button className="primary" onClick={showPlans}>Show my five plans <span>→</span></button></section>
    <section className="results" id="results" aria-live="polite"><div className="section-heading"><div><h2>{submitted ? `${plans.length} meal plans found` : 'Your meal plans will appear here.'}</h2><p>{submitted ? campus.name : 'Choose your target and preferences above.'}</p></div><label>Sort by: <select aria-label="Sort meal plans"><option>Best match</option></select></label></div>{submitted && (plans.length ? <div className="plan-list">{plans.map((plan, index) => <article className="plan" key={`${plan.total}-${index}`}><div className="rank">{index + 1}</div><div className="menu-grid">{([{ label: 'Breakfast', item: plan.breakfast }, { label: 'Lunch', item: plan.lunch }, { label: 'Dinner', item: plan.dinner }] as const).map(({ label, item }) => <div className="meal" key={label}><small>{label}</small><strong>{item.name}</strong><span>{item.calories} kcal</span>{!item.verified && <i>Needs verification</i>}</div>)}</div><div className="total"><strong>{plan.total.toLocaleString()} kcal</strong><small>{plan.total > prefs.target ? '+' : ''}{plan.total - prefs.target} from goal</small><button type="button">View details →</button><button type="button" onClick={() => savePlan(plan)}>Save favorite</button></div></article>)}</div> : <div className="empty"><strong>No safe matches found.</strong><p>Try removing an exclusion or raising a per-meal limit.</p></div>)}</section>
    </>}
    <footer><strong>Meal Match</strong><p>Menu data in this prototype is illustrative. Confirm ingredients and allergens with the cafeteria before eating.</p></footer>
  </main>
}

export default App
