import styles from './PartnerLogo.module.css'

export type PartnerLogoRepresentation = {
  /** Monogram text; omit to derive from partner name */
  initials?: string
}

export function derivePartnerInitials(name: string): string {
  const upperLetters = [...name.matchAll(/\p{Lu}/gu)].map((m) => m[0])
  if (upperLetters.length >= 2) {
    return (upperLetters[0] + upperLetters[1]).toUpperCase()
  }
  const compact = [...name].filter((c) => !/\s/u.test(c))
  return compact.slice(0, 2).join('').toUpperCase()
}

type PartnerLogoProps = {
  name: string
  representation: PartnerLogoRepresentation
  /** Decorative mark; companion text must expose the company name */
  className?: string
}

/** Decorative initials tile for partner listings (pair with visible company name). */
export function PartnerLogo({ name, representation, className }: PartnerLogoProps) {
  const initials = representation.initials ?? derivePartnerInitials(name)
  return (
    <span
      className={[styles.root, className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <span className={styles.glyph}>{initials}</span>
    </span>
  )
}
