import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { EASE, EASE_RISE } from '../lib/motion'
import { useLang } from '../lib/i18n'

export function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const still = useReducedMotion()
  return (
    <motion.div
      initial={still ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-70px' }}
      transition={{ duration: 0.85, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** Заголовок поднимается из-под маски по словам: фирменный вход сайта, больше нигде не дублируется. */
function Rise({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  const still = useReducedMotion()
  return (
    <>
      {text.split(' ').map((w, i) => (
        // Поля у маски: без них она срезает хвосты «р», «у», «щ» и точки над «ё»
        // Видимость ловит сама маска: слово под ней срезано целиком, и наблюдатель его не увидел бы никогда
        <motion.span
          key={i}
          className="-my-[0.18em] inline-block overflow-hidden py-[0.18em] align-bottom"
          initial={still ? false : 'down'}
          whileInView="up"
          viewport={{ once: true }}
        >
          <motion.span
            className={`inline-block ${className}`}
            variants={{ down: { y: '125%' }, up: { y: 0 } }}
            transition={{ duration: 0.95, delay: delay + i * 0.07, ease: EASE_RISE }}
          >
            {w}
          </motion.span>
          {'\u00a0'}
        </motion.span>
      ))}
    </>
  )
}

export function SectionHead({
  title,
  accent,
  lead,
  level = 2,
  center = false,
}: {
  title: string
  accent?: string
  lead?: string
  level?: 1 | 2
  /** Заголовок по центру полосы: раздел цифр открывается как разворот, а не как список */
  center?: boolean
}) {
  // На внутренних страницах заголовок страницы обязан быть h1, иначе документ начинается со второго уровня
  const H = level === 1 ? 'h1' : 'h2'
  return (
    <header className={center ? 'mb-12 text-center' : 'mb-10'}>
        <H
          className={`max-w-[20ch] text-[clamp(1.7rem,4vw,2.9rem)] leading-[1.1] font-extralight tracking-[-0.03em] ${
            center ? 'mx-auto' : ''
          }`}
        >
          <Rise text={title} />
          {accent && <Rise text={accent} className="text-sand" delay={title.split(' ').length * 0.07} />}
        </H>
      {lead && (
        <Reveal delay={0.12}>
          <p className={`mt-6 max-w-[58ch] text-lead text-soft ${center ? 'mx-auto' : ''}`}>{lead}</p>
        </Reveal>
      )}
    </header>
  )
}

/** Одинаковый финал на каждой странице: ни одна страница не должна обрываться в пустоту. */
export function FinalCall() {
  const { t, path } = useLang()
  return (
    <div className="relative mt-12 overflow-hidden border-t border-line pt-12 pb-10 text-center">
      {/* Сайт открывается по центру — пусть так же и закрывается, со своим светом */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[320px]"
        style={{
          background:
            'radial-gradient(ellipse 55% 70% at 50% 62%, rgba(216,179,132,0.10), transparent 72%), radial-gradient(ellipse 38% 55% at 50% 45%, rgba(150,175,215,0.09), transparent 70%)',
        }}
      />
      <div className="relative">
        <Reveal>
          <h2 className="mx-auto max-w-[20ch] text-[clamp(1.9rem,4.4vw,3.2rem)] leading-[1.1] font-extralight tracking-[-0.03em]">
            {t.home.final.title}
            <span className="text-sand">&nbsp;{t.home.final.titleAccent}</span>
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="mx-auto mt-6 max-w-[52ch] text-body text-soft">{t.home.final.text}</p>
        </Reveal>
        <Reveal delay={0.16}>
          <Link
            to={path('/contact')}
            className="mt-10 inline-flex rounded-full border border-white/28 px-8 py-4 font-mono text-label uppercase transition-[background-color,border-color,transform] duration-300 hover:border-white/60 hover:bg-white/[0.08] active:scale-[0.98]"
          >
            {t.home.final.cta}
          </Link>
        </Reveal>
      </div>
    </div>
  )
}
