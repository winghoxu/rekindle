import { Button } from '@/components/ui/button'

export function Welcome({ onAlbum, onGlobe }: { onAlbum: () => void; onGlobe: () => void }) {
  return <section className="ember-welcome space-y-6">
    <div aria-hidden="true" className="ember-plates">
      <img src="/rekindle/plate.png" alt="" width="380" height="363" />
      <img src="/rekindle/right-plate.png" alt="" width="462" height="451" />
    </div>
    <h1 className="ember-welcome-title">Keep their stories close</h1>
    <p className="ember-mono text-center text-foreground">Some memories never grow cold.</p>
    <p className="text-center text-base text-muted-foreground">Save a family recipe in their own voice. Come back to the moments behind it.</p>
    <Button className="ember-start" onClick={onAlbum}>Start your personal journey</Button>
    <p className="text-center"><Button variant="link" onClick={onGlobe}>Explore the memory globe <span aria-hidden="true">→</span></Button></p>
    <p className="text-center text-xs text-muted-foreground">Sample stories. Your memories stay on this device.</p>
  </section>
}
