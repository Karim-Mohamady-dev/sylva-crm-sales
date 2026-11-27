import { useEffect, useMemo, useState } from 'react'
import { detectLang, useDict, type Lang } from './i18n'

type Stage = 'lead' | 'qualified' | 'proposal'

interface Deal {
  id: string
  title: string
  client: string
  value: number
  stage: Stage
  probability: number
  closeDate: string
}

const STAGES: Stage[] = ['lead', 'qualified', 'proposal']
const STAGE_PROBABILITY: Record<Stage, number> = { lead: 20, qualified: 50, proposal: 80 }
const DEALS_KEY = 'sylva-deals'

const SEED_DEALS: Deal[] = [
  { id: 'd1', title: 'Heat pump retrofit', client: 'Nordlys Solar', value: 320000, stage: 'lead', probability: 20, closeDate: '2027-02-15' },
  { id: 'd2', title: 'Solar panel installation', client: 'Fjellvarme', value: 240000, stage: 'lead', probability: 20, closeDate: '2027-01-30' },
  { id: 'd3', title: 'EV charger rollout', client: 'Grønn Energi AS', value: 210000, stage: 'lead', probability: 20, closeDate: '2027-03-10' },
  { id: 'd4', title: 'Smart thermostat pilot', client: 'Havbris Consulting', value: 150000, stage: 'lead', probability: 20, closeDate: '2027-01-20' },
  { id: 'd5', title: 'Service contract', client: 'Fjellvarme', value: 120000, stage: 'qualified', probability: 50, closeDate: '2027-01-15' },
  { id: 'd6', title: 'Office energy audit', client: 'Nordlys Solar', value: 85000, stage: 'qualified', probability: 50, closeDate: '2026-12-22' },
  { id: 'd7', title: 'Ventilation upgrade', client: 'Skogstad Eiendom', value: 75000, stage: 'qualified', probability: 50, closeDate: '2027-02-05' },
  { id: 'd8', title: 'Battery storage system', client: 'Lysefjord Kraft', value: 60000, stage: 'qualified', probability: 50, closeDate: '2027-01-28' },
  { id: 'd9', title: 'District heating extension', client: 'Bergen Kommune', value: 85000, stage: 'proposal', probability: 80, closeDate: '2026-12-18' },
  { id: 'd10', title: 'Solar farm phase 2', client: 'Solvik Gård', value: 64000, stage: 'proposal', probability: 80, closeDate: '2027-01-12' },
  { id: 'd11', title: 'Heat recovery system', client: 'Fjord Marin AS', value: 51000, stage: 'proposal', probability: 80, closeDate: '2026-12-30' },
  { id: 'd12', title: 'Building automation', client: 'Aurora Eiendom', value: 40000, stage: 'proposal', probability: 80, closeDate: '2027-02-01' },
]

function loadDeals(): Deal[] {
  try {
    const raw = localStorage.getItem(DEALS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Deal[]
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // corrupted storage, fall back to seed
  }
  return SEED_DEALS
}

function fmtFull(value: number): string {
  return `kr ${value.toLocaleString('en-US')}`
}

function fmtShort(value: number): string {
  if (value >= 1000) return `kr ${Math.round(value / 1000)}K`
  return `kr ${value}`
}

function fmtDate(iso: string, lang: Lang): string {
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [deals, setDeals] = useState<Deal[]>(loadDeals)
  const [query, setQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [formError, setFormError] = useState('')

  const [form, setForm] = useState({
    title: '',
    client: '',
    value: '',
    stage: 'lead' as Stage,
    probability: 20,
    closeDate: '2027-01-31',
  })

  useEffect(() => {
    try {
      localStorage.setItem(DEALS_KEY, JSON.stringify(deals))
    } catch {
      // storage full or unavailable
    }
  }, [deals])

  useEffect(() => {
    try {
      localStorage.setItem('sylva-lang', lang)
    } catch {
      // ignore
    }
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return deals
    return deals.filter(
      (d) => d.title.toLowerCase().includes(q) || d.client.toLowerCase().includes(q),
    )
  }, [deals, query])

  const stats = useMemo(() => {
    const open = deals.length
    const pipeline = deals.reduce((sum, d) => sum + d.value, 0)
    const weighted = deals.reduce((sum, d) => sum + (d.value * d.probability) / 100, 0)
    const avg = open > 0 ? Math.round(pipeline / open) : 0
    return { open, pipeline, weighted: Math.round(weighted), avg }
  }, [deals])

  const selected = selectedId ? deals.find((d) => d.id === selectedId) ?? null : null

  function moveDeal(id: string, direction: 1 | -1) {
    setDeals((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d
        const idx = STAGES.indexOf(d.stage)
        const next = STAGES[idx + direction]
        if (!next) return d
        return { ...d, stage: next, probability: STAGE_PROBABILITY[next] }
      }),
    )
  }

  function moveDealTo(id: string, stage: Stage) {
    setDeals((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, stage, probability: STAGE_PROBABILITY[stage] } : d,
      ),
    )
  }

  function deleteDeal(id: string) {
    setDeals((prev) => prev.filter((d) => d.id !== id))
    setSelectedId(null)
  }

  function submitDeal(e: React.FormEvent) {
    e.preventDefault()
    const value = Number(form.value)
    if (!form.title.trim() || !form.client.trim() || !Number.isFinite(value) || value <= 0) {
      setFormError(t('form.required'))
      return
    }
    const deal: Deal = {
      id: `d-${Date.now()}`,
      title: form.title.trim(),
      client: form.client.trim(),
      value: Math.round(value),
      stage: form.stage,
      probability: form.probability,
      closeDate: form.closeDate || '2027-01-31',
    }
    setDeals((prev) => [deal, ...prev])
    setForm({ title: '', client: '', value: '', stage: 'lead', probability: 20, closeDate: '2027-01-31' })
    setFormError('')
    setShowForm(false)
  }

  const statCards = [
    { label: t('stats.openDeals'), value: String(stats.open), sub: t('stats.deals') },
    { label: t('stats.pipelineValue'), value: fmtFull(stats.pipeline), sub: '' },
    { label: t('stats.weightedValue'), value: fmtFull(stats.weighted), sub: '' },
    { label: t('stats.avgDealSize'), value: fmtFull(stats.avg), sub: '' },
  ]

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-[#0B1F14] text-emerald-50">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-emerald-900/60 bg-[#0B1F14]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6">
          <a href="#" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400 text-xl font-extrabold text-[#0B1F14]">
              S
            </span>
            <span className="leading-tight">
              <span className="block text-xl font-extrabold tracking-tight text-white">Sylva</span>
              <span className="block text-xs font-medium text-emerald-300/80">{t('app.tagline')}</span>
            </span>
          </a>

          <div className="order-3 w-full sm:order-2 sm:w-auto sm:flex-1 sm:px-4">
            <label className="sr-only" htmlFor="deal-search">
              {t('header.searchLabel')}
            </label>
            <input
              id="deal-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('header.searchPlaceholder')}
              className="w-full rounded-xl border border-emerald-800 bg-[#12291B] px-4 py-2.5 text-sm text-emerald-50 placeholder:text-emerald-400/60 focus:border-lime-400 focus:outline-none sm:max-w-md"
            />
          </div>

          <div className="order-2 ms-auto flex items-center gap-2 sm:order-3 sm:ms-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="rounded-xl border border-emerald-800 bg-[#12291B] px-3 py-2 text-sm font-bold text-emerald-100 transition hover:border-lime-400 hover:text-lime-300"
            >
              {t('header.language')}
            </button>
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="rounded-xl bg-lime-400 px-4 py-2 text-sm font-extrabold text-[#0B1F14] transition hover:bg-lime-300"
            >
              + {t('header.newDeal')}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {t('board.title')}
          </h1>
          <p className="mt-1 text-sm text-emerald-300/80">{t('app.subtitle')}</p>
        </div>

        {/* Stats row */}
        <section aria-label="Pipeline statistics" className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {statCards.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-emerald-900/70 bg-[#12291B] p-4 sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300/80">
                {s.label}
              </p>
              <p className="mt-2 text-xl font-extrabold text-white sm:text-2xl">{s.value}</p>
              {s.sub ? <p className="mt-1 text-xs text-emerald-400/70">{s.sub}</p> : null}
            </div>
          ))}
        </section>

        {/* Add deal form */}
        {showForm ? (
          <section className="mb-8 rounded-2xl border border-lime-400/40 bg-[#12291B] p-5">
            <h2 className="mb-4 text-lg font-bold text-white">{t('form.title')}</h2>
            <form onSubmit={submitDeal} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-emerald-200">{t('form.dealTitle')}</span>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder={t('form.dealTitlePlaceholder')}
                  className="w-full rounded-xl border border-emerald-800 bg-[#0B1F14] px-3 py-2.5 text-sm focus:border-lime-400 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-emerald-200">{t('form.client')}</span>
                <input
                  value={form.client}
                  onChange={(e) => setForm({ ...form, client: e.target.value })}
                  placeholder={t('form.clientPlaceholder')}
                  className="w-full rounded-xl border border-emerald-800 bg-[#0B1F14] px-3 py-2.5 text-sm focus:border-lime-400 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-emerald-200">{t('form.value')}</span>
                <input
                  type="number"
                  min={1}
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder={t('form.valuePlaceholder')}
                  className="w-full rounded-xl border border-emerald-800 bg-[#0B1F14] px-3 py-2.5 text-sm focus:border-lime-400 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-emerald-200">{t('form.stage')}</span>
                <select
                  value={form.stage}
                  onChange={(e) => {
                    const stage = e.target.value as Stage
                    setForm({ ...form, stage, probability: STAGE_PROBABILITY[stage] })
                  }}
                  className="w-full rounded-xl border border-emerald-800 bg-[#0B1F14] px-3 py-2.5 text-sm focus:border-lime-400 focus:outline-none"
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>
                      {t(`board.stages.${s}`)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-emerald-200">{t('form.probability')}</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.probability}
                  onChange={(e) => setForm({ ...form, probability: Number(e.target.value) })}
                  className="w-full rounded-xl border border-emerald-800 bg-[#0B1F14] px-3 py-2.5 text-sm focus:border-lime-400 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-emerald-200">{t('form.closeDate')}</span>
                <input
                  type="date"
                  value={form.closeDate}
                  onChange={(e) => setForm({ ...form, closeDate: e.target.value })}
                  className="w-full rounded-xl border border-emerald-800 bg-[#0B1F14] px-3 py-2.5 text-sm focus:border-lime-400 focus:outline-none [color-scheme:dark]"
                />
              </label>
              <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
                <button
                  type="submit"
                  className="rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-extrabold text-[#0B1F14] transition hover:bg-lime-300"
                >
                  {t('form.submit')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-emerald-800 px-5 py-2.5 text-sm font-bold text-emerald-100 transition hover:border-emerald-600"
                >
                  {t('form.cancel')}
                </button>
                {formError ? <p className="text-sm font-semibold text-red-400">{formError}</p> : null}
              </div>
            </form>
          </section>
        ) : null}

        {/* Kanban board */}
        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-emerald-900/70 bg-[#12291B] p-8 text-center text-sm text-emerald-300/80">
            {t('board.noResults')}
          </p>
        ) : (
          <section className="grid gap-4 lg:grid-cols-3">
            {STAGES.map((stage) => {
              const columnDeals = filtered.filter((d) => d.stage === stage)
              const columnValue = columnDeals.reduce((sum, d) => sum + d.value, 0)
              return (
                <div
                  key={stage}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    if (dragId) moveDealTo(dragId, stage)
                    setDragId(null)
                  }}
                  className="rounded-2xl border border-emerald-900/70 bg-[#0E2418] p-4"
                >
                  <div className="mb-4 flex items-baseline justify-between gap-2">
                    <h2 className="text-base font-extrabold text-white">
                      {t(`board.stages.${stage}`)}{' '}
                      <span className="ml-1 rounded-full bg-lime-400/15 px-2 py-0.5 text-xs font-bold text-lime-300">
                        {columnDeals.length}
                      </span>
                    </h2>
                    <span className="text-xs font-semibold text-emerald-300/70">
                      {fmtShort(columnValue)}
                    </span>
                  </div>

                  {columnDeals.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-emerald-800 p-4 text-center text-xs text-emerald-400/60">
                      {t('board.empty')}
                    </p>
                  ) : (
                    <ul className="space-y-3">
                      {columnDeals.map((deal) => {
                        const idx = STAGES.indexOf(deal.stage)
                        return (
                          <li key={deal.id}>
                            <article
                              draggable
                              onDragStart={() => setDragId(deal.id)}
                              onDragEnd={() => setDragId(null)}
                              onClick={() => setSelectedId(deal.id)}
                              className="cursor-pointer rounded-xl border border-emerald-800/80 bg-[#12291B] p-4 transition hover:border-lime-400/60 hover:shadow-lg hover:shadow-black/30"
                            >
                              <h3 className="text-sm font-bold text-white">{deal.title}</h3>
                              <p className="mt-0.5 text-xs font-medium text-emerald-300/80">{deal.client}</p>
                              <div className="mt-3 flex items-center justify-between gap-2">
                                <span className="text-base font-extrabold text-lime-300">
                                  {fmtShort(deal.value)}
                                </span>
                                <span className="rounded-full bg-lime-400/15 px-2 py-0.5 text-xs font-bold text-lime-300">
                                  {deal.probability}%
                                </span>
                              </div>
                              <p className="mt-2 text-xs text-emerald-400/70">
                                {t('board.closeDate')}: {fmtDate(deal.closeDate, lang)}
                              </p>
                              <div className="mt-3 flex gap-2 border-t border-emerald-800/70 pt-3">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    moveDeal(deal.id, -1)
                                  }}
                                  className="flex-1 rounded-lg border border-emerald-800 px-2 py-1.5 text-xs font-bold text-emerald-100 transition hover:border-lime-400 disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                  ← {t('board.movePrev')}
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === STAGES.length - 1}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    moveDeal(deal.id, 1)
                                  }}
                                  className="flex-1 rounded-lg bg-lime-400 px-2 py-1.5 text-xs font-extrabold text-[#0B1F14] transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                  {t('board.moveNext')} →
                                </button>
                              </div>
                            </article>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )
            })}
          </section>
        )}
      </main>

      <footer className="border-t border-emerald-900/60 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <p className="text-xs text-emerald-400/70">Sylva — Sales CRM</p>
          <p className="flex items-center gap-2 text-xs text-emerald-400/70">
            <span className="rounded-full border border-lime-400/40 bg-lime-400/10 px-2 py-0.5 font-bold text-lime-300">
              {t('footer.demo')}
            </span>
            {t('footer.note')}
          </p>
        </div>
      </footer>

      {/* Deal detail modal */}
      {selected ? (
        <div
          className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 p-4 sm:items-center"
          onClick={() => setSelectedId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-emerald-800 bg-[#12291B] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-extrabold text-white">{selected.title}</h2>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label={t('deal.close')}
                className="rounded-lg border border-emerald-800 px-2.5 py-1 text-sm font-bold text-emerald-100 transition hover:border-lime-400"
              >
                ✕
              </button>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-emerald-300/80">{t('deal.client')}</dt>
                <dd className="font-bold text-white">{selected.client}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-emerald-300/80">{t('board.value')}</dt>
                <dd className="font-extrabold text-lime-300">{fmtFull(selected.value)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-emerald-300/80">{t('board.probability')}</dt>
                <dd className="font-bold text-white">{selected.probability}%</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-emerald-300/80">{t('board.closeDate')}</dt>
                <dd className="font-bold text-white">{fmtDate(selected.closeDate, lang)}</dd>
              </div>
            </dl>
            <label className="mt-5 block">
              <span className="mb-1 block text-sm font-semibold text-emerald-200">{t('deal.stage')}</span>
              <select
                value={selected.stage}
                onChange={(e) => moveDealTo(selected.id, e.target.value as Stage)}
                className="w-full rounded-xl border border-emerald-800 bg-[#0B1F14] px-3 py-2.5 text-sm focus:border-lime-400 focus:outline-none"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {t(`board.stages.${s}`)}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(t('deal.deleteConfirm'))) deleteDeal(selected.id)
                }}
                className="rounded-xl bg-red-500/90 px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-red-500"
              >
                {t('deal.delete')}
              </button>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="rounded-xl border border-emerald-800 px-4 py-2.5 text-sm font-bold text-emerald-100 transition hover:border-emerald-600"
              >
                {t('deal.close')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
