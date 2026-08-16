export type MealTime = 'Breakfast' | 'Lunch' | 'Dinner'
export type MenuItem = { name: string; calories: number; vegetarian?: boolean; allergens: string[]; verified?: boolean }
export type Campus = { id: string; name: string; area: string; menus: Record<MealTime, MenuItem[]> }

const standardMenus: Record<MealTime, MenuItem[]> = {
  Breakfast: [
    { name: '두부채소죽', calories: 360, vegetarian: true, allergens: [], verified: false },
    { name: '햄치즈채소토스트', calories: 517, allergens: ['milk', 'wheat'], verified: true },
    { name: '소고기미역국', calories: 704, allergens: [], verified: false },
    { name: '프렌치토스트 브런치', calories: 674, allergens: ['egg', 'milk', 'wheat'], verified: true },
  ],
  Lunch: [
    { name: '너비아니 에그 샐러드', calories: 510, allergens: ['egg'], verified: false },
    { name: '우삼겹 아보카도 포케', calories: 719, allergens: [], verified: false },
    { name: '베지 갈비살 마늘종 덮밥', calories: 802, vegetarian: true, allergens: ['soy'], verified: false },
    { name: '밀양 돼지국밥 & 소면', calories: 626, allergens: ['wheat'], verified: false },
    { name: '참나물 불고기 파스타', calories: 889, allergens: ['milk', 'wheat'], verified: false },
  ],
  Dinner: [
    { name: '채소 비빔밥', calories: 610, vegetarian: true, allergens: ['egg', 'soy'], verified: false },
    { name: '제주식 소고기 사태 해장국', calories: 706, allergens: [], verified: false },
    { name: '오징어 덮밥', calories: 913, allergens: ['shellfish'], verified: false },
    { name: '풀드포크 바게트', calories: 979, allergens: ['wheat'], verified: false },
  ],
}

export const campuses: Campus[] = [
  { id: 'sds-jamsil', name: 'Samsung SDS Jamsil', area: 'Songpa, Seoul', menus: standardMenus },
  { id: 'seoul-rd', name: 'Samsung Seoul R&D Campus', area: 'Seocho, Seoul', menus: standardMenus },
  { id: 'sds-pangyo', name: 'Samsung SDS Pangyo IT Campus', area: 'Seongnam', menus: standardMenus },
  { id: 'digital-city', name: 'Samsung Digital City', area: 'Suwon', menus: standardMenus },
]

export const allergens = ['egg', 'milk', 'wheat', 'soy', 'shellfish']
