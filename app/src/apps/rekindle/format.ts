export type FilterGroup = 'person' | 'year' | 'dish'
export const groupNames: Record<FilterGroup, string> = { person: 'Person', year: 'Year', dish: 'Dish' }
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
