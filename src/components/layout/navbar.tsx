'use client'

import { ArrowUpRight, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Logo } from '@/components/layout/logo'
import { siteConfig } from '@/data/site'
import { cn } from '@/lib/utils'

const SCROLL_THRESHOLD = 56

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [footerVisible, setFooterVisible] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    let ticking = false
    const update = () => {
      ticking = false
      setScrolled(window.scrollY > SCROLL_THRESHOLD)
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        window.requestAnimationFrame(update)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const footer = document.getElementById('contact')
    if (!footer) return
    const observer = new IntersectionObserver(
      (entries) => {
        setFooterVisible(entries[0]?.isIntersecting ?? false)
      },
      { threshold: 0.05 },
    )
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  const hidden = footerVisible
  const compact = scrolled && !footerVisible
  const navItems = siteConfig.nav.filter((item) => item.label !== 'Home')

  const linkClasses = cn(
    'inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-[0.18em]',
    'transition-[background-color,color,padding,font-size] duration-300 motion-reduce:transition-none hover:bg-ame-light/10 hover:text-ame-light',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ame-light/70',
    compact ? 'px-2.5 py-1.5 text-[10px] text-ame-light/85' : 'px-3.5 py-2 text-[11px] text-ame-light/65',
  )

  const ctaClasses = cn(
    'inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-[#4038c8] font-bold uppercase tracking-[0.18em] text-ame-light shadow-lg shadow-primary/30',
    'transition-[padding,font-size,scale,transform] duration-300 motion-reduce:transition-none hover:scale-[1.04] hover:brightness-110',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ame-light/70',
    compact ? 'px-4 py-1.5 text-[10px]' : 'px-5 py-2.5 text-[11px]',
  )

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 flex h-16 w-full items-center justify-center',
        'transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none',
        hidden && 'pointer-events-none translate-y-[-8px] opacity-0',
      )}
    >
      <div
        className={cn(
          'relative flex items-center justify-center border backdrop-blur-none',
          'transition-[width,max-width,height,border-radius,border-color,box-shadow,padding] duration-300 ease-out motion-reduce:transition-none',
          compact
            ? 'h-12 w-full max-w-4xl rounded-full border-ame-muted/40 backdrop-blur-2xl px-3 shadow-[0_16px_40px_-18px_rgba(17,15,74,0.55)] sm:px-5'
            : 'h-16 w-full max-w-[100vw] rounded-none border-ame-muted/0 px-4 shadow-none sm:px-6 lg:px-8',
        )}
      >
        {/* Background surfaces — clipped to the bar's live geometry */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          {/* Dark translucent glass surface — compact state */}
          <div
            className={cn(
              'absolute inset-0 bg-ame-primary/45 transition-opacity duration-300 delay-200 ease-out motion-reduce:transition-none',
              compact ? 'opacity-100' : 'opacity-0',
            )}
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
          {/* Brand */}
          <Link
            href="/"
            aria-label="AME — Association of Manufacturing Engineers, CEG"
            className="group flex shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ame-light/70 sm:gap-3"
          >
            <Logo
              className={cn(
                'transition-[width,height] duration-300 motion-reduce:transition-none group-hover:scale-105',
                compact ? 'size-9' : 'size-10 sm:size-11',
              )}
            />
            <span className={cn('font-black leading-none tracking-tight text-ame-light transition-[font-size] duration-300 motion-reduce:transition-none', compact ? 'text-xl' : 'text-2xl sm:text-3xl')}>
              AME
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navItems.map((item) => {
                const active = isActive(pathname, item.href)

                if (item.label === 'Contact') {
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        {...(item.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                        className={ctaClasses}
                      >
                        {item.label}
                        {item.external ? <ArrowUpRight className="size-3.5" aria-hidden="true" /> : null}
                      </Link>
                    </li>
                  )
                }

                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      {...(item.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                      aria-current={active ? 'page' : undefined}
                      className={cn(linkClasses, active && 'bg-ame-light/10 text-ame-light')}
                    >
                      {item.label}
                      {item.external ? (
                        <ArrowUpRight className="size-3.5 opacity-70" aria-hidden="true" />
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex size-10 items-center justify-center rounded-full border border-ame-muted/40 bg-ame-light/5 text-ame-light transition-colors hover:bg-ame-light/10 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ame-light/70 lg:hidden"
          >
            {isOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile navigation panel */}
        {isOpen ? (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className="absolute inset-x-0 top-full mt-3 animate-in rounded-2xl border border-ame-light/10 bg-gradient-to-br from-ame-primary to-ame-secondary p-3 shadow-2xl fade-in slide-in-from-top-2 duration-200 motion-reduce:animate-none lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active = isActive(pathname, item.href)

                if (item.label === 'Contact') {
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        {...(item.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                        onClick={() => setIsOpen(false)}
                        className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#4038c8] px-4 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-ame-light transition-transform duration-200 hover:scale-[1.02] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ame-light/70"
                      >
                        {item.label}
                        {item.external ? <ArrowUpRight className="size-4" aria-hidden="true" /> : null}
                      </Link>
                    </li>
                  )
                }

                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      {...(item.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        'flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-ame-light/75 transition-colors hover:bg-ame-light/10 hover:text-ame-light motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ame-light/70',
                        active && 'bg-ame-light/10 text-ame-light',
                      )}
                    >
                      {item.label}
                      {item.external ? <ArrowUpRight className="size-4 opacity-70" aria-hidden="true" /> : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        ) : null}
      </div>
    </header>
  )
}