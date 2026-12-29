export default function Logo({ className = 'w-10 h-10' }) {
  return <img src="/logo.webp" alt="Mugisha Prince logo" className={`${className} shrink-0 rounded-full object-cover`} />
}
