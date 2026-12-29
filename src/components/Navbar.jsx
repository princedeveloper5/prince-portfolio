import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react'
import Logo from './Logo'
import { api } from '../api.js'

const pages = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Projects', path: '/projects' },
  { name: 'Skills', path: '/skills' },
]

export default function Navbar() {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Mugisha Prince')
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('theme') === 'light' ? 'light' : 'dark' } catch { return 'dark' }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* Storage can be unavailable. */ }
  }, [theme])

  useEffect(() => {
    let active = true
    const load = () => {
      api('/api/home').then(data => { if (active && data?.name) setName(data.name) }).catch(() => {})
    }
    load()
    window.addEventListener('focus', load)
    return () => { active = false; window.removeEventListener('focus', load) }
  }, [])

  useEffect(() => { setOpen(false) }, [location.pathname, location.search])
  useEffect(() => {
    const close = event => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [open])
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const resize = () => { if (media.matches) setOpen(false) }
    media.addEventListener('change', resize)
    return () => media.removeEventListener('change', resize)
  }, [])

  return (
    <header className="studio-header">
      <div className="studio-bar">
        <Link to="/" className="studio-brand" aria-label={`${name}, home`} onClick={() => setOpen(false)}>
          <Logo className="studio-logo" />
          <span className="studio-brand-text"><strong>{name}</strong><small>Developer portfolio</small></span>
        </Link>

        <nav className="studio-desktop-nav" aria-label="Primary navigation">
          {pages.map(({ name: label, path }) => (
            <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => `studio-link${isActive ? ' is-current' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="studio-actions">
          <button type="button" className="studio-tool" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(v => v === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <NavLink to="/contact" className="studio-contact">Let’s talk <ArrowUpRight size={17} aria-hidden="true" /></NavLink>
          <button type="button" className="studio-tool studio-menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="studio-mobile-nav" onClick={() => setOpen(v => !v)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && <>
        <button className="studio-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />
        <nav id="studio-mobile-nav" className="studio-mobile-nav" aria-label="Mobile navigation">
          {[...pages, { name: 'Contact', path: '/contact' }].map(({ name: label, path }) => (
            <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `studio-mobile-link${isActive ? ' is-current' : ''}`}>
              {label}<ArrowUpRight size={17} aria-hidden="true" />
            </NavLink>
          ))}
        </nav>
      </>}
    </header>
  )
}
