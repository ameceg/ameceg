import Image from 'next/image'
import { ArrowRight } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { siteConfig } from '@/data/site'

export function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center overflow-hidden border-b border-ame-muted/15 bg-ame-canvas text-ame-light"
    >
      {/* Background Ambient Depth & Structural Diagonals */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-1/2 right-[8%] -translate-y-1/2 h-[420px] w-[420px] rounded-full bg-ame-primary/25 blur-[120px] sm:h-[640px] sm:w-[640px]" />
        <div className="absolute top-1/3 right-[24%] -translate-y-1/2 h-[260px] w-[260px] rounded-full bg-ame-secondary/20 blur-[110px] sm:h-[420px] sm:w-[420px]" />
        <div className="absolute -top-24 -left-24 h-[380px] w-[380px] rounded-full bg-ame-primary/10 blur-[120px]" />
        <div className="absolute -top-[20%] left-1/3 h-[140%] w-px rotate-[35deg] bg-gradient-to-b from-transparent via-ame-muted/15 to-transparent" />
        <div className="absolute -top-[20%] right-1/4 h-[140%] w-px rotate-[35deg] bg-gradient-to-b from-transparent via-ame-muted/10 to-transparent" />
      </div>

      {/* Giant "AME" Watermark Typography */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-6 z-0 select-none font-black leading-none tracking-tighter text-ame-muted/10 sm:bottom-8 sm:left-12 text-[18vw]"
      >
        AME
      </span>

      <Container className="relative z-10 grid grid-cols-1 gap-10 pt-24 pb-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-24">

        {/* Left Content Column */}
        <div className="lg:col-span-7 xl:col-span-7">

          {/* Eyebrow */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold uppercase tracking-widest">
            <span className="size-1.5 rounded-full bg-ame-light/60" aria-hidden="true" />
            <span className="text-ame-light">AME · CEG</span>
            <span className="h-px w-6 bg-ame-muted/40" aria-hidden="true" />
            <span className="text-ame-light/55">Association of Manufacturing Engineers</span>
          </div>

          {/* Headline */}
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight leading-[1.15] sm:text-5xl lg:text-6xl">
            <span className="block text-ame-light">Shaping the future of</span>
            <span className="block bg-gradient-to-b from-ame-light via-ame-light/85 to-ame-muted/60 bg-clip-text pb-3 pt-1 text-transparent">
              Manufacturing
            </span>
          </h1>

          {/* Description */}
          <p className="mt-2 max-w-lg text-base leading-relaxed text-ame-light/70 sm:text-lg">
            {siteConfig.description} Bridging the gap between academic theory and industrial excellence.
          </p>

          {/* Call to Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-5">
            <a
              href="#about"
              className={buttonVariants({
                variant: 'default',
                size: 'lg',
                className:
                  'group/cta relative flex h-12 sm:h-14 items-center gap-2.5 rounded-xl border border-ame-muted/30 bg-gradient-to-r from-ame-primary to-ame-secondary px-8 text-base font-semibold text-ame-light shadow-[0_16px_40px_-16px_rgba(17,15,74,0.9)] transition-all duration-300 hover:scale-[1.02] hover:border-ame-muted/50 hover:shadow-[0_20px_48px_-16px_rgba(17,15,74,0.95)]',
              })}
            >
              Discover AME
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover/cta:translate-x-1"
                aria-hidden="true"
              />
            </a>

            <a
              href="#team"
              className="group inline-flex h-12 sm:h-14 items-center gap-2.5 rounded-xl border border-ame-muted/40 bg-ame-primary/20 px-6 text-sm font-medium text-ame-light/90 transition-all duration-300 hover:border-ame-muted/60 hover:bg-ame-light/10 hover:text-ame-light"
            >
              Meet the Board
            </a>
          </div>
        </div>

        {/* Right Graphic/Logo Visual Column */}
        <div className="lg:col-span-5 xl:col-span-5">
          <div className="relative mx-auto max-w-md lg:max-w-none">

            <div className="relative group">
              <Image
                src="/images/hero.png"
                alt="AME Manufacturing Engineering Logo"
                width={340}
                height={340}
                priority
                className="relative z-10 size-auto max-h-72 object-contain drop-shadow-[0_0_28px_rgba(17,15,74,0.45)] transition-transform duration-500 group-hover:scale-105"
              />

              <figcaption className="absolute -bottom-4 left-2 z-20 inline-flex items-center gap-2 rounded-lg border border-ame-muted/30 bg-ame-primary/50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-ame-light/75 backdrop-blur-sm">
                <span className="size-1.5 rounded-full bg-ame-light/70" aria-hidden="true" />
                Dept. of Manufacturing Engineering · CEG
              </figcaption>
            </div>

          </div>
        </div>

      </Container>
    </section>
  )
}