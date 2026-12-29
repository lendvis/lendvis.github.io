import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useLang } from '../lib/i18n'
import { trackGoal } from '../lib/metrika'
import type { Cut, Site } from '../sites'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
/** Доля пути внутри отрезка [a, b], со смягчением на концах */
const span = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a))
  return t * t * (3 - 2 * t)
}

const COVER = 'absolute inset-0 flex items-center justify-center'
const TITLE = 'px-6 text-center font-serif text-[clamp(2.6rem,10vw,8.5rem)] leading-none tracking-[-0.03em]'

/** Ножи: по кадру проходит лезвие, и крышка расходится двумя половинами вместе с надписью. */
function Blade({ p, title }: { p: MotionValue<number>; title: string }) {
  const edge = useTransform(p, (v) => `inset(0 ${100 - span(v, 0.02, 0.3) * 100}% 0 0)`)
  const glint = useTransform(p, (v) => 1 - span(v, 0.34, 0.5))
  const up = useTransform(p, (v) => `translate3d(${-span(v, 0.26, 0.46) * 3}%, ${-span(v, 0.36, 0.9) * 72}%, 0)`)
  const down = useTransform(p, (v) => `translate3d(${span(v, 0.26, 0.46) * 3}%, ${span(v, 0.36, 0.9) * 72}%, 0)`)
  // Половины шире кадра: при сдвиге вдоль реза у боковой кромки не должно быть щели
  const half = 'absolute inset-y-0 -inset-x-[4%] flex items-center justify-center bg-[#1c2023] text-[#e9e6e0]'
  return (
    <>
      <motion.div className={half} style={{ transform: up, clipPath: 'polygon(0 0,100% 0,100% 36%,0 64%)' }}>
        <span className={TITLE}>{title}</span>
      </motion.div>
      <motion.div className={half} style={{ transform: down, clipPath: 'polygon(0 64%,100% 36%,100% 100%,0 100%)' }}>
        <span className={TITLE}>{title}</span>
      </motion.div>
      <motion.svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        style={{ clipPath: edge, opacity: glint }}
      >
        <line x1="0" y1="63" x2="100" y2="37" stroke="#fff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </motion.svg>
    </>
  )
}

/* Край кляксы: сумма нескольких волн по углу. Числа постоянные — форма не прыгает между кадрами. */
const POINTS = 96
const BLOT = Array.from({ length: POINTS }, (_, i) => {
  const a = (i / POINTS) * Math.PI * 2
  const wave = 0.1 * Math.sin(3 * a + 0.6) + 0.07 * Math.sin(7 * a + 2.1) + 0.05 * Math.sin(13 * a + 4) + 0.03 * Math.sin(23 * a)
  return { x: Math.cos(a), y: Math.sin(a) * 1.6, k: 1 + wave }
})
const blot = (r: number) =>
  r <= 0 ? 'circle(0%)' : `polygon(${BLOT.map((b) => `${(50 + b.x * b.k * r).toFixed(2)}% ${(50 + b.y * b.k * r).toFixed(2)}%`).join(',')})`

/** Настил из шести полос: каждая уходит в свою сторону, сверху вниз, как проход валика. */
const STRIPS = ['#8e501e', '#95572a', '#8e501e', '#9b6036', '#8e501e', '#95572a']

function Strip({ p, i, title }: { p: MotionValue<number>; i: number; title: string }) {
  const n = STRIPS.length
  const from = 0.06 + i * 0.09
  const transform = useTransform(p, (v) => `translate3d(${(i % 2 ? 1 : -1) * span(v, from, from + 0.4) * 101}%, 0, 0)`)
  // Полосы заходят друг на друга на волос, иначе на дробных пикселях видны щели
  const clipPath = `inset(${(i / n) * 100}% 0 ${Math.max(0, 100 - ((i + 1) / n) * 100 - 0.15)}% 0)`
  return (
    <motion.div className={`${COVER} text-[#f3eee6]`} style={{ transform, clipPath, background: STRIPS[i] }}>
      <span className={TITLE}>{title}</span>
    </motion.div>
  )
}

function Cover({ cut, p, title }: { cut: Cut; p: MotionValue<number>; title: string }) {
  if (cut === 'blade') return <Blade p={p} title={title} />
  if (cut === 'layers')
    return (
      <>
        {STRIPS.map((_, i) => (
          <Strip key={i} p={p} i={i} title={title} />
        ))}
      </>
    )
  return null
}

/** Ролик играет, только пока его видно, и до этого не скачивается. */
function Reel({ site, still }: { site: Site; still: boolean }) {
  const { lang } = useLang()
  const video = useRef<HTMLVideoElement>(null)
  const [src, setSrc] = useState<string>()
  const [paused, setPaused] = useState(false)
  const held = useRef(false)

  useEffect(() => {
    const el = video.current
    if (!el || still) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSrc((s) => s ?? `${site.reel}${window.innerWidth < 700 ? '-m' : ''}.mp4`)
          if (!held.current) el.play().catch(() => {})
        } else el.pause()
      },
      { rootMargin: '25% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [site.reel, still])

  // Адрес появляется уже после наблюдателя, поэтому первый запуск — отсюда
  useEffect(() => {
    if (src && !held.current) video.current?.play().catch(() => {})
  }, [src])

  const toggle = () => {
    const el = video.current
    if (!el) return
    held.current = !held.current
    setPaused(held.current)
    if (held.current) el.pause()
    else el.play().catch(() => {})
  }

  const label = lang === 'ru' ? (paused ? 'Включить ролик' : 'Остановить ролик') : paused ? 'Play clip' : 'Pause clip'
  return (
    <>
      <video
        ref={video}
        src={src}
        poster={`${site.reel}.webp`}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {!still && (
        <button
          type="button"
          onClick={toggle}
          aria-label={label}
          className="absolute right-2 bottom-2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-ground/75 text-fg transition-colors hover:bg-ground"
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}
          </svg>
        </button>
      )}
    </>
  )
}

function Scene({ site, full, headingLevel }: { site: Site; full: boolean; headingLevel: 2 | 3 }) {
  const { lang } = useLang()
  const still = !!useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 0.2', 'end end'] })
  const ru = lang === 'ru'
  const H = headingLevel === 2 ? 'h2' : 'h3'
  const title = ru ? site.cover : site.coverEn
  const ink = site.cut === 'ink' && !still

  const shot = useTransform(p, (v) => (v >= 0.93 ? 'none' : blot(span(v, 0.1, 0.93) * 82)))
  const halo = useTransform(p, (v) => blot(span(v, 0.02, 0.82) * 94))

  return (
    <div id={site.id} ref={ref} className={still ? 'mb-16' : 'h-[165svh]'}>
      <article className={still ? '' : 'sticky top-[max(72px,calc((100svh-460px)/2))] md:top-[72px]'}>
        <div className="relative h-[min(calc(100svh-290px),62.5vw)] min-h-[200px] w-full overflow-hidden rounded-xl border border-white/12 bg-panel">
          {ink && (
            <>
              <div aria-hidden="true" className={`${COVER} bg-[#efeae0] text-[#0e0d0c]`}>
                <span className={TITLE}>{title}</span>
              </div>
              <motion.div aria-hidden="true" className="absolute inset-0 bg-[#0e0d0c]" style={{ clipPath: halo }} />
            </>
          )}
          <motion.div className="absolute inset-0" style={ink ? { clipPath: shot } : undefined}>
            <Reel site={site} still={still} />
          </motion.div>
          {!still && !ink && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
              <Cover cut={site.cut} p={p} title={title} />
            </div>
          )}
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            aria-hidden="true"
            data-cursor={ru ? 'открыть' : 'open'}
            onClick={() => trackGoal('demo_open')}
            className="absolute inset-0 z-[15]"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-start justify-between gap-x-10 gap-y-4">
          <div className="max-w-[72ch] min-w-0 flex-1 basis-[280px]">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <H className="font-serif text-[clamp(1.4rem,2.6vw,2rem)] leading-tight">{ru ? site.name : site.nameEn}</H>
              <span className="text-[13px] text-faint">{ru ? site.kind : site.kindEn}</span>
            </div>
            <p className={`mt-2 text-[14.5px] leading-[1.55] text-soft ${full ? '' : 'max-w-[52ch]'}`}>
              {full ? (ru ? site.summary : site.summaryEn) : ru ? site.short : site.shortEn}
            </p>
          </div>
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackGoal('demo_open')}
            aria-label={`${ru ? 'Открыть сайт' : 'Open site'} ${ru ? site.name : site.nameEn}`}
            className="inline-flex min-h-[44px] items-center rounded-full border border-sand/60 bg-sand/10 px-6 font-mono text-micro text-fg uppercase transition-colors hover:bg-sand hover:text-ground"
          >
            {ru ? 'Открыть' : 'Open'}
          </a>
        </div>
      </article>
    </div>
  )
}

/** Три 3D-сайта подряд. На главной коротко, на странице проектов с полным описанием. */
export function SiteReels({ sites, full = false, headingLevel = 3 }: { sites: Site[]; full?: boolean; headingLevel?: 2 | 3 }) {
  return (
    <div className="space-y-20">
      {sites.map((s) => (
        <Scene key={s.id} site={s} full={full} headingLevel={headingLevel} />
      ))}
    </div>
  )
}
