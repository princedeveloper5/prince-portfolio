import { useEffect, useState } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { api } from '../../api.js'

const groups = {
  timeline: { title: 'Career timeline', fields: [['title', 'Milestone'], ['organization', 'Organization'], ['date', 'Date or period'], ['description', 'Description']] },
  certificates: { title: 'Certificates', fields: [['title', 'Certificate name'], ['issuer', 'Issuer'], ['date', 'Date'], ['url', 'Verification link']] },
  testimonials: { title: 'Testimonials', fields: [['name', 'Person’s name'], ['role', 'Role or organization'], ['quote', 'Their feedback']] },
}
const empty = { timeline: [], certificates: [], testimonials: [] }

export default function HighlightsManagement() {
  const [data, setData] = useState(empty)
  const [message, setMessage] = useState('')
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    api('/api/portfolio-highlights', { auth: true }).then(result => {
      setData({ ...empty, ...result })
      setReady(true)
    }).catch(err => setMessage(err.message || 'Could not load highlights.'))
  }, [])

  const change = (group, index, field, value) => setData(previous => ({
    ...previous, [group]: previous[group].map((entry, i) => i === index ? { ...entry, [field]: value } : entry),
  }))
  const add = group => setData(previous => ({
    ...previous, [group]: [...previous[group], Object.fromEntries(groups[group].fields.map(([field]) => [field, '']))],
  }))
  const remove = (group, index) => setData(previous => ({
    ...previous, [group]: previous[group].filter((_, i) => i !== index),
  }))
  const save = async () => {
    setSaving(true)
    setMessage('')
    try {
      for (const [group, { fields }] of Object.entries(groups)) {
        if (data[group].some(entry => !entry[fields[0][0]]?.trim())) {
          setMessage(`Fill in the first field for every ${groups[group].title.toLowerCase()} entry, or remove empty entries.`)
          return
        }
      }
      const result = await api('/api/portfolio-highlights', { method: 'PUT', auth: true, body: data })
      setData(result)
      setMessage('Your portfolio highlights were saved.')
    } catch (err) { setMessage(err.message || 'Could not save highlights.') }
    finally { setSaving(false) }
  }

  return <AdminLayout currentPage="Portfolio highlights">
    <div className="mx-auto max-w-4xl space-y-6 p-4 text-slate-100 sm:p-6">
      <div><h1 className="text-2xl font-bold">Portfolio highlights</h1><p className="mt-2 text-sm text-slate-400">Add your real milestones, certificates and feedback. Empty sections stay hidden on your portfolio.</p></div>
      {message && <p role="status" className="rounded-lg border border-slate-600 p-3 text-sm">{message}</p>}
      {ready && Object.entries(groups).map(([group, { title, fields }]) => <section key={group} className="space-y-4 rounded-xl border border-slate-700 p-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {data[group].map((entry, index) => <div key={index} className="space-y-3 rounded-lg border border-slate-700 p-3">
          {fields.map(([field, label]) => <label key={field} className="grid gap-1 text-sm text-slate-300">
            {label}
            {['description', 'quote'].includes(field)
              ? <textarea value={entry[field] || ''} onChange={e => change(group, index, field, e.target.value)} maxLength={3000} rows={3} className="rounded-md bg-[#08152a] p-2 text-white" />
              : <input value={entry[field] || ''} onChange={e => change(group, index, field, e.target.value)} maxLength={3000} className="rounded-md bg-[#08152a] p-2 text-white" />}
          </label>)}
          <button type="button" onClick={() => remove(group, index)} className="text-sm text-red-300">Remove entry</button>
        </div>)}
        <button type="button" onClick={() => add(group)} disabled={data[group].length >= 50} className="rounded-lg border border-slate-500 px-3 py-2 text-sm">Add entry</button>
      </section>)}
      {ready && <button type="button" onClick={save} disabled={saving} className="rounded-lg bg-cyan-600 px-5 py-3 font-semibold text-white disabled:opacity-60">{saving ? 'Saving…' : 'Save highlights'}</button>}
    </div>
  </AdminLayout>
}
