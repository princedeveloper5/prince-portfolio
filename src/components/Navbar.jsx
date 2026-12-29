import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, Moon, Share2, Sun, X } from 'lucide-react'
import { FaFacebookF, FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa'
import Logo from './Logo'
import { api } from '../api.js'

const pages = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Projects', path: '/projects' },
  { name: 'Skills', path: '/skills' },
]
const networks = [
  { name: 'GitHub', field: 'githubUrl', Icon: FaGithub },
  { name: 'LinkedIn', field: 'linkedinUrl', Icon: FaLinkedinIn },
  { name: 'Instagram', field: 'instagramUrl', Icon: FaInstagram },
  { name: 'Facebook', field: 'facebookUrl', Icon: FaFacebookF },
]

export default function Navbar() {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [socialOpen, setSocialOpen] = useState(false)
  const [name, setName] = useState('Mugisha Prince')
  const [socials, setSocials] = useState([])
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
      api('/api/about').then(data => {
        if (active) setSocials(networks.filter(({ field }) => ['https://', 'http://'].some(prefix => String(data?.[field] || '').trim().toLowerCase().startsWith(prefix))).map(({ name, field, Icon }) => ({ name, Icon, href: data[field] })))
      }).catch(() => {})
    }
    load()
    window.addEventListener('focus', load)
    return () => { active = false; window.removeEventListener('focus', load) }
  }, [])

  useEffect(() => { setOpen(false); setSocialOpen(false) }, [location.pathname, location.search])
  useEffect(() => {
    const close = event => {
      if (event.key === 'Escape') { setOpen(false); setSocialOpen(false) }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  useEffect(() => {
    if (!socialOpen) return
    const closeOutside = event => {
      if (!event.target.closest('.studio-social-wrap')) setSocialOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [socialOpen])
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

  const socialItems = socials.map(({ name: label, Icon, href }) => (
    <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="studio-social-link" onClick={() => { setSocialOpen(false); setOpen(false) }}>
      <Icon size={17} aria-hidden="true" /><span>{label}</span><ArrowUpRight size={14} aria-hidden="true" />
    </a>
  ))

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
          {socials.length > 0 && <div className="studio-social-wrap">
            <button type="button" className="studio-tool" aria-label="Social profiles" aria-expanded={socialOpen} onClick={() => setSocialOpen(v => !v)}><Share2 size={18} /></button>
            {socialOpen && <div className="studio-social-panel">{socialItems}</div>}
          </div>}
          <button type="button" className="studio-tool" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(v => v === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <NavLink to="/contact" className="studio-contact">Let’s talk <ArrowUpRight size={17} aria-hidden="true" /></NavLink>
          <button type="button" className="studio-tool studio-menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="studio-mobile-nav" onClick={() => { setOpen(v => !v); setSocialOpen(false) }}>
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
          {socials.length > 0 && <div className="studio-mobile-socials">{socialItems}</div>}
        </nav>
      </>}
    </header>
  )
}
