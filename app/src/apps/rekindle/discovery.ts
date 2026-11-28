import { emptyFilters, filterMemories, type Memory } from './memories'

type Collection = 'family' | 'explore'
export type Discovery = { collection: Collection; query: string; place: string }
export const initialDiscovery: Discovery = { collection: 'family', query: '', place: '' }
export const places = [
  { id: 'guangzhou', name: 'Guangzhou', coordinates: [113.26, 23.13] as [number, number] },
  { id: 'hong-kong', name: 'Hong Kong', coordinates: [114.17, 22.32] as [number, number] },
  { id: 'london', name: 'London', coordinates: [-0.12, 51.51] as [number, number] },
]
export function locationOf(memory: Memory) {
  return memory.local ? undefined : places.find(place => place.id === memory.placeId)
}
export function discover(memories: Memory[], state: Discovery) {
  const collection = memories.filter(memory => state.collection === 'family' || (!memory.local && memory.explore))
  const matches = filterMemories(collection, { ...emptyFilters, search: state.query })
  const place = matches.some(memory => locationOf(memory)?.id === state.place) ? state.place : ''
  return { place, matches, visible: place ? matches.filter(memory => locationOf(memory)?.id === place) : matches }
}
