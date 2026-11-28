import { useEffect, useId, useRef, useState } from 'react'
import { geoDistance, geoGraticule10, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { places } from './discovery'

export function Globe({ placeIds, selected, onSelect, onList, longitude, onRotate }: {
  placeIds: string[]; selected: string; onSelect: (place: string) => void; onList: () => void;
  longitude: number; onRotate: (longitude: number) => void;
}) {
  const [land, setLand] = useState<GeoPermissibleObjects | null>(null)
  const [failed, setFailed] = useState(false)
  const drag = useRef<{ x: number; y: number; longitude: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)
  const clip = useId()
  useEffect(() => {
    const controller = new AbortController()
    fetch('/rekindle/land.geojson', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('Map unavailable')
      const data = await response.json() as GeoPermissibleObjects
      if (!data || data.type !== 'FeatureCollection' || !('features' in data) || !Array.isArray(data.features)) throw new Error('Invalid map')
      setLand(data)
    }).catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [])
  const projection = geoOrthographic().translate([160, 160]).scale(150).rotate([-longitude, -20]).clipAngle(90)
  const path = geoPath(projection)
  if (failed) return <section className="space-y-4 py-8"><h2>Open the list instead</h2><p>The globe could not load. Every memory is still in the list.</p><Button onClick={onList}>Open list view</Button></section>
  return <section aria-label="Memory globe" className="space-y-2">
    {!land && <p role="status" className="text-sm text-muted-foreground">Loading the globe…</p>}
    <svg viewBox="0 0 320 320" className="ember-globe mx-auto w-full max-w-96" aria-label="Rotate the globe with a horizontal drag or the buttons below"
      onPointerDown={event => { suppressClick.current = false; drag.current = { x: event.clientX, y: event.clientY, longitude, moved: false } }}
      onPointerMove={event => {
        const start = drag.current
        if (!start) return
        const dx = event.clientX - start.x
        if (!start.moved && Math.abs(event.clientY - start.y) > Math.abs(dx)) { drag.current = null; return }
        if (Math.abs(dx) > 8) { start.moved = true; event.currentTarget.setPointerCapture?.(event.pointerId); onRotate(start.longitude - dx * 0.5) }
      }}
      onPointerUp={() => { suppressClick.current = drag.current?.moved ?? false; drag.current = null }} onPointerCancel={() => { drag.current = null }}>
      <defs><clipPath id={clip}><circle cx="160" cy="160" r="150" /></clipPath></defs>
      <circle cx="160" cy="160" r="150" className="ember-ocean" />
      <g clipPath={`url(#${clip})`}>
        {land && <path d={path(land) ?? ''} className="ember-land" />}
        <path d={path(geoGraticule10())!} className="ember-grid" />
        {places.filter(place => placeIds.includes(place.id) && geoDistance(place.coordinates, [longitude, 20]) < Math.PI / 2).map(place => {
          const point = projection(place.coordinates)!
          return <g key={place.id} transform={`translate(${point[0]},${point[1]})`} role="button" tabIndex={0}
            aria-label={`Select ${place.name}`} aria-pressed={selected === place.id} className="ember-pin"
            onClick={() => { if (!suppressClick.current) onSelect(place.id); suppressClick.current = false }}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(place.id) } }}>
            <circle r="22" className="ember-pin-halo" /><circle r={selected === place.id ? 9 : 6} className="ember-pin-dot" />
            <title>{place.name}</title>
          </g>
        })}
      </g>
    </svg>
    <div aria-label="Choose a place" className="flex flex-wrap justify-center gap-2">
      {places.filter(place => placeIds.includes(place.id)).map(place => <Button key={place.id} variant="ghost" aria-pressed={selected === place.id} onClick={() => onSelect(place.id)}>{place.name}</Button>)}
    </div>
    <div className="flex items-center justify-between gap-2"><Button variant="ghost" aria-label="Turn globe left" onClick={() => onRotate(longitude - 30)}><ArrowLeft /></Button><p className="text-center text-xs text-muted-foreground">Drag to turn · Select a place</p><Button variant="ghost" aria-label="Turn globe right" onClick={() => onRotate(longitude + 30)}><ArrowRight /></Button></div>
  </section>
}
