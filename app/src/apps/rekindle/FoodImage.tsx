import type { Memory } from './memories'

const photos: Record<string, { src: string; alt: string }> = {
  Dumplings: { src: '/rekindle/dumplings-plated.png', alt: 'Dumplings with spring onions on a red illustrated plate' },
  Eggs: { src: '/rekindle/tomato-eggs-plated.png', alt: 'Tomato and eggs on a red illustrated plate' },
}

export function FoodImage({ memory }: { memory: Memory }) {
  const photo = memory.local ? undefined : photos[memory.dish]
  return <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-background">
    <img src={photo?.src ?? '/rekindle/plate.png'} alt={photo?.alt ?? 'A red hand-drawn plate with a village scene'}
      loading="lazy" width={photo ? 1254 : 380} height={photo ? 1254 : 363} className="h-full w-full object-contain p-5 sm:p-6" />
  </div>
}
