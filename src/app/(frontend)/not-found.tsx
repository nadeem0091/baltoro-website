import { GemArt } from '@/components/stone/GemArt'
import { ButtonLink } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <section className="container-x grid min-h-[70svh] items-center gap-10 py-24 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="data text-[0.8125rem] text-mist">404</p>
        <h1 className="mt-4 text-d1 text-ivory">This stone hasn’t been found yet.</h1>
        <p className="mt-6 max-w-[40ch] text-lede text-mist">
          The page may have moved, or the stone may have been sold and archived. The collection is the best place to
          start again.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/collection">Explore the Collection</ButtonLink>
          <ButtonLink href="/" variant="secondary">
            Home
          </ButtonLink>
        </div>
      </div>
      <div className="mx-auto w-56 lg:col-span-5 lg:w-80">
        <GemArt form="rough" color="#9FD8DF" seed="not-found" label="An uncut crystal" className="h-auto w-full" />
      </div>
    </section>
  )
}
