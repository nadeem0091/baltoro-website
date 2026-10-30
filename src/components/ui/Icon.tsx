import type { SVGProps } from 'react'

/** Thin-line icon set drawn for BALTORO (1.25 px stroke on a 24 grid). */
const PATHS = {
  search: 'M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 5 5',
  bag: 'M5.5 8.5h13l-1 12h-11Zm3.5 0V7a3 3 0 0 1 6 0v1.5',
  heart:
    'M12 19.5s-7.5-4.6-7.5-10A4 4 0 0 1 12 7.2a4 4 0 0 1 7.5 2.3c0 5.4-7.5 10-7.5 10Z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5',
  message: 'M4.5 5.5h15v10h-9l-4 3.5v-3.5h-2Z',
  menu: 'M3.5 8h17M3.5 16h17',
  close: 'M5.5 5.5l13 13m0-13-13 13',
  chevron: 'm7 10 5 5 5-5',
  arrow: 'M4 12h15m-5-5 5 5-5 5',
  globe:
    'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Zm-8.5-8.5h17M12 3.5c2.3 2.3 3.4 5.1 3.4 8.5s-1.1 6.2-3.4 8.5c-2.3-2.3-3.4-5.1-3.4-8.5S9.7 5.8 12 3.5Z',
  whatsapp:
    'M5 19.5l1.1-3.6A7.8 7.8 0 1 1 9 18.6Zm4.4-11c.3-.3.8-.3 1 .1l.7 1.4c.1.3 0 .6-.2.8l-.5.5a5.4 5.4 0 0 0 2.6 2.6l.5-.5c.2-.2.5-.3.8-.2l1.4.7c.4.2.4.7.1 1-.9 1-2.2 1.1-3.4.5a8 8 0 0 1-3.8-3.8c-.6-1.2-.5-2.5.5-3.4Z',
} as const

export type IconName = keyof typeof PATHS

type Props = SVGProps<SVGSVGElement> & { name: IconName; size?: number }

export function Icon({ name, size = 22, strokeWidth = 1.25, ...rest }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
