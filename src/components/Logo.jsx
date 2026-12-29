export default function Logo({ className = 'w-10 h-10' }) {
  return (
    <svg className={`${className} shrink-0 portfolio-mark`} viewBox="0 0 64 64" role="img" aria-label="Mugisha Prince mark">
      <rect width="64" height="64" rx="18" fill="currentColor" />
      <path d="M14 45V19l18 17 18-17v26M14 19l18 17 18-17" fill="none" stroke="var(--mark-ink, #271c30)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
