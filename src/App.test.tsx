import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'

const storageKey = 'meal-match-preferences-v1'

function renderApp() {
  const user = userEvent.setup()
  render(<App />)
  return user
}

async function showPlans() {
  const user = renderApp()
  await user.click(screen.getByRole('button', { name: /show my five plans/i }))
  return user
}

describe('Meal Match planning behavior', () => {
  beforeEach(() => localStorage.clear())

  it('starts with defaults and waits for the employee to request plans', () => {
    renderApp()

    expect(screen.getByRole('spinbutton', { name: /daily calorie target/i })).toHaveValue(1900)
    expect(screen.getByRole('heading', { name: /your meal plans will appear here/i })).toBeVisible()
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  })

  it('shows the five closest complete plans ordered by distance from the target', async () => {
    await showPlans()

    const plans = screen.getAllByRole('article')
    expect(plans).toHaveLength(5)
    expect(screen.getByRole('heading', { name: '5 meal plans found' })).toBeVisible()

    const totals = plans.map((plan) => Number(within(plan).getByText(/kcal$/, { selector: '.total strong' }).textContent?.replace(/\D/g, '')))
    const distances = totals.map((total) => Math.abs(total - 1900))
    expect(distances).toEqual([...distances].sort((left, right) => left - right))
  })

  it('filters every meal by vegetarian preference', async () => {
    const user = renderApp()
    await user.click(screen.getByRole('checkbox', { name: /vegetarian only/i }))
    await user.click(screen.getByRole('button', { name: /show my five plans/i }))

    expect(screen.getByRole('heading', { name: '1 meal plans found' })).toBeVisible()
    const plan = screen.getByRole('article')
    expect(within(plan).getByText('두부채소죽')).toBeVisible()
    expect(within(plan).getByText('베지 갈비살 마늘종 덮밥')).toBeVisible()
    expect(within(plan).getByText('채소 비빔밥')).toBeVisible()
  })

  it('excludes plans containing a selected allergen and supports toggling it off', async () => {
    const user = renderApp()
    const egg = screen.getByRole('button', { name: 'egg' })

    await user.click(egg)
    expect(egg).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: /show my five plans/i }))
    expect(screen.getAllByRole('article').every((plan) => !within(plan).queryByText('너비아니 에그 샐러드'))).toBe(true)

    await user.click(egg)
    expect(egg).toHaveAttribute('aria-pressed', 'false')
  })

  it('shows a useful empty state when a per-meal limit removes all safe options', async () => {
    const user = renderApp()
    const breakfastLimit = screen.getByRole('spinbutton', { name: /^breakfast/i })
    await user.clear(breakfastLimit)
    await user.type(breakfastLimit, '100')
    await user.click(screen.getByRole('button', { name: /show my five plans/i }))

    expect(screen.getByRole('heading', { name: '0 meal plans found' })).toBeVisible()
    expect(screen.getByText(/no safe matches found/i)).toBeVisible()
  })

  it('updates the calorie goal and labels plans above it with a positive difference', async () => {
    const user = renderApp()
    const target = screen.getByRole('spinbutton', { name: /daily calorie target/i })
    await user.clear(target)
    await user.type(target, '600')
    await user.click(screen.getByRole('button', { name: /show my five plans/i }))

    expect(screen.getAllByText(/^\+\d+ from goal$/).length).toBeGreaterThan(0)
  })

  it('changes campus while retaining equivalent planning behavior', async () => {
    const user = renderApp()
    await user.selectOptions(screen.getByRole('combobox', { name: /campus/i }), 'digital-city')
    await user.click(screen.getByRole('button', { name: /show my five plans/i }))

    expect(screen.getByText('Samsung Digital City', { selector: '.section-heading p' })).toBeVisible()
    expect(screen.getAllByRole('article')).toHaveLength(5)
  })
})

describe('Meal Match preference persistence', () => {
  it('loads saved preferences and falls back to the first campus when the saved campus is unknown', () => {
    localStorage.setItem(storageKey, JSON.stringify({ campus: 'unknown', target: 2100, vegetarian: true }))
    renderApp()

    expect(screen.getByRole('spinbutton', { name: /daily calorie target/i })).toHaveValue(2100)
    expect(screen.getByRole('checkbox', { name: /vegetarian only/i })).toBeChecked()
    expect(screen.getByRole('heading', { name: /your meal plans will appear here/i })).toBeVisible()
  })

  it('uses safe defaults when stored preferences are malformed', () => {
    localStorage.setItem(storageKey, '{not-json')
    renderApp()

    expect(screen.getByRole('spinbutton', { name: /daily calorie target/i })).toHaveValue(1900)
    expect(screen.getByRole('checkbox', { name: /vegetarian only/i })).not.toBeChecked()
  })

  it('writes changed preferences back to browser storage', async () => {
    const user = renderApp()
    await user.click(screen.getByRole('checkbox', { name: /vegetarian only/i }))

    expect(JSON.parse(localStorage.getItem(storageKey) ?? '{}')).toMatchObject({ vegetarian: true })
  })
})

describe('Favorites and history navigation', () => {
  it('saves a generated plan and shows it in Favorites', async () => {
    const user = await showPlans()
    const firstPlan = screen.getAllByRole('article')[0]
    await user.click(within(firstPlan).getByRole('button', { name: /save favorite/i }))
    await user.click(screen.getByRole('button', { name: 'Favorites' }))

    expect(screen.getByRole('heading', { name: 'Favorites' })).toBeVisible()
    expect(screen.getByText('1 saved')).toBeVisible()
    expect(screen.getByText('두부채소죽')).toBeVisible()
  })

  it('records a planning run and displays it in History', async () => {
    const user = await showPlans()
    await user.click(screen.getByRole('button', { name: 'History' }))

    expect(screen.getByRole('heading', { name: 'History' })).toBeVisible()
    expect(screen.getByText('Samsung SDS Jamsil')).toBeVisible()
    expect(screen.getByText(/5 plans · 1,900 kcal target/)).toBeVisible()
  })
})
