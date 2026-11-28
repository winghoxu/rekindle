import { z } from 'zod'

export const memorySchema = z.object({
  id: z.string(), title: z.string(), person: z.string(), date: z.string(), dish: z.string(),
  place: z.string(), story: z.string(), recipe: z.array(z.string()), local: z.boolean(), createdAt: z.string().optional(), updatedAt: z.string().optional(), placeId: z.string().optional(), explore: z.boolean().optional(),
  quote: z.string().optional(), original: z.string().optional(), translation: z.string().optional(), time: z.string().optional(), serves: z.string().optional(),
})
export type Memory = z.infer<typeof memorySchema>
export const STORAGE_KEY = 'rekindle-memory-drafts-v1'
export const samples: Memory[] = [
  { id: 'first', title: 'My first dumplings', person: 'Jason', date: '2026-11-28', dish: 'Dumplings', place: 'London', placeId: 'london', explore: false, time: '40 min', serves: 'Makes 20',
    quote: 'Crooked is fine. Crooked is yours.',
    story: 'My folds were crooked. Grandma said that was how she could tell they were mine.',
    recipe: ['Mix chopped cabbage with pork, ginger and a little salt.', 'Spoon the filling into wrappers. Wet the edges and fold.', 'Boil until the filling is cooked through. Serve together.'], local: false },
  { id: 'newyear', title: 'New Year at home', person: 'Mei', date: '2026-02-16', dish: 'Dumplings', place: 'Guangzhou', placeId: 'guangzhou', explore: true, time: '35 min', serves: 'Makes 24',
    quote: 'Leave room for one more.', original: '「落少少鹽，唔好太多！」', translation: '“A little salt – not too much!”',
    story: 'Every New Year, we leave one place at the table for someone coming home.',
    recipe: ['Make the dumpling filling.', 'Gather around the table to fold.', 'Cook in batches and share while warm.'], local: false },
  { id: 'fold', title: 'The first fold', person: 'Mei', date: '2023-11-28', dish: 'Dumplings', place: 'Guangzhou', placeId: 'guangzhou', explore: true, time: '30 min', serves: 'Makes 16',
    quote: 'Pinch here. Now you know.', original: '「喺度捏實佢。」', translation: '“Pinch it shut here.”',
    story: 'She put her hands over mine. Pinch here, she said. Now you know.',
    recipe: ['Place a spoonful of filling in a wrapper.', 'Fold in half, then pinch the edges shut.', 'Keep covered while you finish the rest.'], local: false },
  { id: 'eggs', title: 'Sunday tomato eggs', person: 'Dad', date: '2023-05-14', dish: 'Eggs', place: 'Hong Kong', placeId: 'hong-kong', explore: true, time: '15 min', serves: 'Serves 3',
    quote: 'Rice is ready. Come and eat.', original: '「食飯啦！」', translation: '“Time to eat!”',
    story: 'Nothing fancy. Just the sound of the wok and Dad calling us to the table.',
    recipe: ['Scramble the eggs gently and set aside.', 'Cook chopped tomatoes until soft.', 'Return the eggs to the pan. Serve with rice.'], local: false },
  { id: 'soup', title: 'A bowl after school', person: 'Dad', date: '1998-09-08', dish: 'Soup', place: 'Hong Kong', placeId: 'hong-kong', explore: true, time: '1 hr', serves: 'Serves 4',
    story: 'There was always a pot waiting on the stove, even on the days we came home late.',
    recipe: ['Add carrots, corn and ginger to a pot of water.', 'Simmer until the vegetables are tender.', 'Season to taste and serve warm.'], local: false },
  { id: 'home', title: 'Where it all began', person: 'Mei', date: '1975-01-12', dish: 'Dumplings', place: 'Guangzhou', placeId: 'guangzhou', explore: true, time: '45 min', serves: 'Makes 30',
    quote: 'Every New Year, we folded them together.',
    story: 'A small kitchen. A red plate. Enough dumplings for everyone who knocked.',
    recipe: ['Prepare the filling and wrappers.', 'Fold together at the kitchen table.', 'Cook and pass the plate around.'], local: false },
]
export function readDrafts(): { memories: Memory[]; error: string } {
  try {
    const data = memorySchema.array().parse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
    return { memories: data, error: '' }
  } catch {
    return { memories: [], error: 'Saved drafts could not be read. Keep a copy of your words before you leave.' }
  }
}
export type Filters = { search: string; person: string; year: string; dish: string }
export const emptyFilters: Filters = { search: '', person: '', year: '', dish: '' }
export function filterMemories(memories: Memory[], filters: Filters) {
  return memories.filter(memory => {
    const text = `${memory.title} ${memory.person} ${memory.place} ${memory.dish} ${memory.story}`.toLowerCase()
    return text.includes(filters.search.trim().toLowerCase()) &&
      (!filters.person || memory.person === filters.person) &&
      (!filters.year || memory.date.slice(0, 4) === filters.year) &&
      (!filters.dish || memory.dish === filters.dish)
  }).sort((a, b) => {
    if (!a.date && !b.date) return (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
    if (!a.date) return -1
    if (!b.date) return 1
    return b.date.localeCompare(a.date)
  })
}
