import { Link } from 'react-router-dom'
import { Hero } from '../sections/Hero'
import { Showcase } from '../sections/Showcase'
import { FinalCall, Reveal, SectionHead } from '../sections/kit'
import { Numbers } from '../sections/Numbers'
import { ScrollLit } from '../components/ScrollLit'
import { useLang } from '../lib/i18n'
import { projects } from '../data'
import { sites } from '../sites'
import { SiteReels } from '../components/SiteReel'

const wrap = 'mx-auto max-w-[1180px] px-5 sm:px-8'
/* Разделы идут плотно: воздух между ними Олег просил убрать. */
const gap = 'pb-14 sm:pb-20'

/** Ссылка вглубь: главная только знакомит, подробности живут на своей странице. */
function More({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Reveal delay={0.1}>
      <Link
        to={to}
        className="mt-12 inline-block border-b border-white/30 pb-1 font-mono text-label text-soft uppercase transition-colors hover:border-white/70 hover:text-fg"
      >
        {children}
      </Link>
    </Reveal>
  )
}

/**
 * Главная — витрина, а не весь сайт: кратко обо всём, красиво и с записью на созвон.
 * Подробности про услуги, проекты и студию живут на отдельных страницах.
 */
export default function Home() {
  const { t, path } = useLang()
  // Витрина главной — три сильнейших: продающий бот, самая красивая мобилка, демо с глубиной.
  // Явный список, а не первые три по порядку: порядок в data.ts — общий для страницы «Проекты».
  const featured = ['Бот записи клиентов', 'Ателье на заказ', 'Блокчейн-практика']
  const shown = featured.map((n) => projects.find((p) => p.name === n)).filter(Boolean) as typeof projects

  return (
    <>
      <Hero />

      {/* Второй экран — кто это делает. Подробности живут на своей странице. */}
      <section className={`${wrap} pt-24 ${gap} sm:pt-28`}>
        <h2 className="sr-only">
          {t.about.title} {t.about.titleAccent}
        </h2>
        <ScrollLit
          text={t.about.lead}
          className="max-w-[24ch] text-[clamp(1.9rem,5vw,3.6rem)] leading-[1.12] font-extralight tracking-[-0.035em] text-fg"
        />
        <More to={path('/about')}>{t.nav.about}</More>
      </section>

      {/* 3D-сайты: самое зрелищное, что есть у студии, поэтому стоят первыми */}
      <section className={`${wrap} ${gap} pt-16 sm:pt-20`}>
        <SectionHead title={t.home.sites.title} accent={t.home.sites.titleAccent} lead={t.home.sites.lead} />
        <SiteReels sites={sites} />
      </section>

      {/* Витрина на чистом фоне: карточки — единственное, на что смотрят, без фото-подложки */}
      <section className={`${wrap} ${gap} pt-16 sm:pt-20`}>
        <SectionHead title={t.home.work.title} accent={t.home.work.titleAccent} lead={t.home.work.lead} />
        <Showcase projects={shown} />
      </section>

      {/* Нижнего отступа нет намеренно: финальный блок несёт свой собственный воздух,
          вместе с ним между последней цифрой и призывом набегала пустая треть экрана. */}
      <section className={`${wrap}`}>
        <SectionHead title={t.home.numbers.title} accent={t.home.numbers.titleAccent} center />
        <Numbers />
      </section>

      <section className={`${wrap} pb-4`}>
        <FinalCall />
      </section>
    </>
  )
}
