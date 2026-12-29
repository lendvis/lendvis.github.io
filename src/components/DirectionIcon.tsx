import { useEffect, useRef } from 'react'

/**
 * Крупные иконки направлений. Рисованные, а не из набора: тонкая линия,
 * одна геометрия на все шесть — чтобы читались как одна семья, а не как чужие значки.
 */
/** Линии иконки прочерчиваются, когда она входит в кадр, один раз. */
function useDraw() {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = ref.current
    if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const parts = [...svg.querySelectorAll<SVGGeometryElement>('path,rect,circle,line,ellipse')]
    const anims = parts.map((el, i) => {
      el.setAttribute('pathLength', '1')
      const a = el.animate(
        [
          { strokeDasharray: '1 1.1', strokeDashoffset: 1.05 },
          { strokeDasharray: '1 1.1', strokeDashoffset: 0 },
        ],
        { duration: 900, delay: Math.min(i * 90, 450), easing: 'cubic-bezier(.6,0,.1,1)', fill: 'backwards' },
      )
      a.pause()
      return a
    })
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      anims.forEach((a) => a.play())
      io.disconnect()
    }, { threshold: 0.4 })
    io.observe(svg)
    return () => {
      io.disconnect()
      anims.forEach((a) => a.cancel())
    }
  }, [])
  return ref
}

export function DirectionIcon({ n, className = '' }: { n: string; className?: string }) {
  const ref = useDraw()
  const common = {
    ref,
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.1,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className,
  }

  switch (n) {
    // Сайты и веб-сервисы — окно браузера
    case '01':
      return (
        <svg {...common}>
          <rect x="4" y="8" width="40" height="32" rx="3" />
          <path d="M4 17h40" />
          <circle cx="9.5" cy="12.5" r="1.1" />
          <circle cx="14" cy="12.5" r="1.1" />
          <circle cx="18.5" cy="12.5" r="1.1" />
          <path d="M11 24h13M11 30h9M31 22.5l4.5 4.5L31 31.5" opacity="0.65" />
        </svg>
      )
    // Мобильные приложения — два экрана рядом
    case '02':
      return (
        <svg {...common}>
          <rect x="9" y="5" width="20" height="38" rx="3.5" />
          <path d="M16.5 9h5" />
          <rect x="32" y="14" width="10" height="24" rx="2.5" opacity="0.55" />
          <path d="M14 20h10M14 26h7" opacity="0.65" />
          <circle cx="19" cy="37.5" r="1.3" />
        </svg>
      )
    // Блокчейн — сцепленные звенья
    case '03':
      return (
        <svg {...common}>
          <path d="M24 6l13 7.5v15L24 36l-13-7.5v-15z" />
          <path d="M24 21L11 13.5M24 21l13-7.5M24 21v15" opacity="0.55" />
          <circle cx="24" cy="21" r="1.3" opacity="0.85" />
        </svg>
      )
    // Бекенды — стопка узлов
    case '04':
      return (
        <svg {...common}>
          <rect x="7" y="8" width="34" height="9" rx="2" />
          <rect x="7" y="19.5" width="34" height="9" rx="2" />
          <rect x="7" y="31" width="34" height="9" rx="2" />
          <circle cx="13" cy="12.5" r="1.2" />
          <circle cx="13" cy="24" r="1.2" />
          <circle cx="13" cy="35.5" r="1.2" />
          <path d="M31 12.5h5M31 24h5M31 35.5h5" opacity="0.55" />
        </svg>
      )
    // Поддержка и багфиксы — лупа над сбитой строкой
    case '05':
      return (
        <svg {...common}>
          <path d="M5 34h11M32 34h11" opacity="0.5" />
          <path d="M16 34l4-7 4 14 4-7" opacity="0.85" />
          <circle cx="27" cy="17" r="10" />
          <path d="M34.5 24.5L42 32" />
          <path d="M23 17h8M27 13v8" opacity="0.5" />
        </svg>
      )
    // Боты и мини-приложения — знак бота: голова с антенной, реплика рядом
    case '07':
      return (
        <svg {...common}>
          <path d="M24 6v5" />
          <circle cx="24" cy="4.5" r="1.6" />
          <rect x="8" y="11" width="32" height="22" rx="5" />
          <circle cx="18" cy="21" r="1.7" />
          <circle cx="30" cy="21" r="1.7" />
          <path d="M19 27h10" opacity="0.6" />
          <path d="M14 38h20a4 4 0 004-4M14 38l-3 4v-4" opacity="0.5" />
        </svg>
      )
    // Серверы и инфраструктура — облако с выкладкой вверх
    case '08':
      return (
        <svg {...common}>
          <path d="M14.5 33a7.5 7.5 0 01-.6-14.98 10 10 0 0119.3-2.2A7.6 7.6 0 0134.5 33" />
          <path d="M24 41V25" />
          <path d="M19 30l5-5 5 5" />
        </svg>
      )
    // Моделирование процессов — поток, сходящийся в узкое горло
    case '09':
      return (
        <svg {...common}>
          <circle cx="13" cy="9" r="1.8" opacity="0.75" />
          <circle cx="24" cy="9" r="1.8" opacity="0.75" />
          <circle cx="35" cy="9" r="1.8" opacity="0.75" />
          <path d="M7 16h34l-12 13v11l-10 5V29z" />
          <path d="M24 44v-4" opacity="0.6" />
        </svg>
      )
    // Тестирование и аудит — щит с галочкой
    case '10':
      return (
        <svg {...common}>
          <path d="M24 5l15 5.5v11.5c0 9-6.4 14.6-15 17.5-8.6-2.9-15-8.5-15-17.5V10.5z" />
          <path d="M17 23.5l5 5 9.5-10.5" opacity="0.9" />
        </svg>
      )
    // 1С — таблица с итоговой строкой
    default:
      return (
        <svg {...common}>
          <rect x="7" y="6" width="34" height="36" rx="3" />
          <path d="M7 15h34M7 24h34M7 33h34" opacity="0.55" />
          <path d="M19 15v27M31 15v27" opacity="0.35" />
          <path d="M12 10.5h8" opacity="0.7" />
          <path d="M23.5 37.5h13" opacity="0.9" />
        </svg>
      )
  }
}
