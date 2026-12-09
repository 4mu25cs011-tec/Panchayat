import React, { useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { useLang } from '../contexts/LanguageContext'
import { useComplaints } from '../contexts/ComplaintContext'
import { CATEGORIES, WARDS, COMPLAINT_STAGES, Complaint } from '../data/constants'
import {
  Users, Search, Filter, ArrowUpRight, CheckCircle2,
  Clock, AlertTriangle, MapPin, EyeOff, FileText,
  SlidersHorizontal, ChevronRight
} from 'lucide-react'

export default function JanSunwai() {
  const { t, lang } = useLang()
  const { complaints } = useComplaints()

  const [selectedWard, setSelectedWard] = useState<number | 'all'>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Filter complaints
  const filtered = complaints.filter(c => {
    if (selectedWard !== 'all' && c.ward !== selectedWard) return false
    if (selectedStatus !== 'all' && c.status !== selectedStatus) return false
    if (selectedCategory !== 'all' && c.category !== selectedCategory) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const matchToken = c.token.toLowerCase().includes(q)
      const matchTitle = c.title.toLowerCase().includes(q)
      const matchDesc = c.description.toLowerCase().includes(q)
      const matchLoc = c.locality.toLowerCase().includes(q)
      if (!matchToken && !matchTitle && !matchDesc && !matchLoc) return false
    }
    return true
  })

  const totalCount = complaints.length
  const activeCount = complaints.filter(c => c.status === 'active').length
  const resolvedCount = complaints.filter(c => c.status === 'resolved').length
  const escalatedCount = complaints.filter(c => c.status === 'escalated').length

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-semibold mb-3">
          <Users className="w-3.5 h-3.5" />
          {t('Social Audit & Transparency Portal', 'सामाजिक अंकेक्षण एवं जन पारदर्शिता मंच')}
        </div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          {t('Jan Sunwai Public Transparency Wall', 'जन सुनवाई सार्वजनिक पारदर्शिता दीवार')}
        </h1>
        <p className="text-sm text-gray-500 mt-1 max-w-3xl">
          {t(
            'Live, unedited public register of all citizen grievances submitted to Rampur Gram Panchayat. Empowering citizens through open scrutiny and administrative accountability.',
            'रामपुर ग्राम पंचायत को प्रस्तुत सभी शिकायतों का लाइव और निष्पक्ष सार्वजनिक रजिस्टर। प्रशासनिक जवाबदेही और खुली जांच द्वारा सशक्त नागरिक।'
          )}
        </p>
      </div>

      {/* Zero-Pill Unboxed Key Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 px-4 bg-white rounded-2xl border border-gray-200 shadow-xs mb-8">
        <div className="border-l-2 border-gray-300 pl-4">
          <span className="text-xs uppercase tracking-wider font-semibold text-gray-400 block">
            {t('Total Grievances', 'कुल दर्ज शिकायतें')}
          </span>
          <span className="text-3xl font-extrabold text-gray-900 font-mono tabular-nums">
            {totalCount}
          </span>
          <span className="text-[11px] text-gray-500 block mt-0.5">{t('100% Publicly Audited', '100% सार्वजनिक जांच')}</span>
        </div>

        <div className="border-l-2 border-amber-500 pl-4">
          <span className="text-xs uppercase tracking-wider font-semibold text-amber-600 block">
            {t('Under Action', 'कार्यवाही गतिमान')}
          </span>
          <span className="text-3xl font-extrabold text-amber-600 font-mono tabular-nums">
            {activeCount}
          </span>
          <span className="text-[11px] text-gray-500 block mt-0.5">{t('Assigned to Field Teams', 'क्षेत्रीय दल को सौंपा गया')}</span>
        </div>

        <div className="border-l-2 border-india-green pl-4">
          <span className="text-xs uppercase tracking-wider font-semibold text-india-green-dark block">
            {t('Fully Resolved', 'सफलतापूर्वक निस्तारित')}
          </span>
          <span className="text-3xl font-extrabold text-india-green font-mono tabular-nums">
            {resolvedCount}
          </span>
          <span className="text-[11px] text-gray-500 block mt-0.5">{t('With ATR & Photo Proof', 'ATR व फोटो साक्ष्य सहित')}</span>
        </div>

        <div className="border-l-2 border-red-500 pl-4">
          <span className="text-xs uppercase tracking-wider font-semibold text-red-600 block">
            {t('Escalated to Block', 'ब्लॉक स्तर पर प्रेषित')}
          </span>
          <span className="text-3xl font-extrabold text-red-600 font-mono tabular-nums">
            {escalatedCount}
          </span>
          <span className="text-[11px] text-gray-500 block mt-0.5">{t('Referred to BDO Office', 'BDO कार्यालय को संदर्भित')}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('Search by token, title, mohalla, or description...', 'टोकन, शीर्षक, मोहल्ला या विवरण से खोजें...')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-purple-600 focus:ring-2 focus:ring-purple-100 outline-none"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 bg-white outline-none focus:border-purple-600"
            >
              <option value="all">{t('All Statuses', 'सभी स्थितियां')}</option>
              <option value="active">{t('Active / In Progress', 'सक्रिय / प्रगति पर')}</option>
              <option value="resolved">{t('Resolved', 'निस्तारित')}</option>
              <option value="escalated">{t('Escalated to BDO', 'उच्चाधिकारी को प्रेषित')}</option>
            </select>

            {/* Ward Filter */}
            <select
              value={selectedWard}
              onChange={e => setSelectedWard(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 bg-white outline-none focus:border-purple-600"
            >
              <option value="all">{t('All Wards (1-10)', 'सभी वार्ड (1-10)')}</option>
              {WARDS.map(w => (
                <option key={w.id} value={w.id}>
                  Ward {w.id} ({t(w.name, w.nameHi)})
                </option>
              ))}
            </select>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 bg-white outline-none focus:border-purple-600"
            >
              <option value="all">{t('All Categories', 'सभी श्रेणियां')}</option>
              {CATEGORIES.map(c => (
                <option key={c.id} value={c.id}>
                  {t(c.name, c.nameHi)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Unboxed Metadata List (Zero-Pill Discipline) */}
      <div className="space-y-4">
        {filtered.length > 0 ? (
          filtered.map(complaint => {
            const cat = CATEGORIES.find(c => c.id === complaint.category)
            const ward = WARDS.find(w => w.id === complaint.ward)
            const stage = COMPLAINT_STAGES.find(s => s.id === complaint.stage)

            return (
              <motion.div
                key={complaint.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="flex-1 min-w-0">
                  {/* Top unboxed metadata line */}
                  <div className="flex items-center gap-3 text-xs text-gray-500 font-mono mb-2 flex-wrap">
                    <span className="font-extrabold text-saffron-dark tracking-wider text-sm">
                      {complaint.token}
                    </span>
                    <span>•</span>
                    <span className="text-gray-700 font-sans font-semibold">
                      Ward {complaint.ward} ({ward ? t(ward.name, ward.nameHi) : ''})
                    </span>
                    <span>•</span>
                    <span className="text-gray-600 font-sans">
                      {cat ? t(cat.name, cat.nameHi) : complaint.category}
                    </span>
                    <span>•</span>
                    <span className="text-gray-400">
                      {new Date(complaint.filedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-base font-bold text-gray-900 leading-snug">
                    {t(complaint.title, complaint.titleHi)}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {complaint.description}
                  </p>

                  {/* Citizen identity & Locality */}
                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      {complaint.isAnonymous ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                          <span className="text-amber-800 font-medium italic">{t('Anonymous Citizen', 'गुमनाम नागरिक')}</span>
                        </>
                      ) : (
                        <>
                          <span className="font-semibold text-gray-700">{complaint.citizenName}</span>
                          <span className="font-mono text-gray-400">({complaint.citizenPhone.slice(0, 4)}••••••)</span>
                        </>
                      )}
                    </div>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      <span>{complaint.locality} {complaint.landmark ? `(${complaint.landmark})` : ''}</span>
                    </div>
                  </div>
                </div>

                {/* Right Status & Stage column */}
                <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-between gap-3 shrink-0 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-gray-100">
                  <div className="text-left md:text-right">
                    <span className={`text-xs uppercase font-extrabold tracking-wider block ${
                      complaint.status === 'resolved'
                        ? 'text-india-green'
                        : complaint.status === 'escalated'
                          ? 'text-red-600'
                          : 'text-amber-600'
                    }`}>
                      ● {complaint.status === 'resolved' ? t('Resolved', 'निस्तारित') : complaint.status === 'escalated' ? t('Escalated to BDO', 'BDO को प्रेषित') : t('In Progress', 'प्रगति पर')}
                    </span>
                    <span className="text-xs font-semibold text-gray-700 block mt-0.5">
                      {t(`Stage ${complaint.stage}: ${stage?.name}`, `चरण ${complaint.stage}: ${stage?.nameHi}`)}
                    </span>
                  </div>

                  <Link
                    to={`/track?token=${complaint.token}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-saffron-dark hover:text-saffron group"
                  >
                    <span>{t('View Live Trail', 'लाइव इतिहास देखें')}</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            )
          })
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <Filter className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <h3 className="font-bold text-gray-800 text-sm">
              {t('No grievances matched your filters', 'आपके फिल्टर के अनुसार कोई शिकायत नहीं मिली')}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {t('Try resetting ward or status filters to explore all community records.', 'सभी सामुदायिक रिकॉर्ड देखने हेतु फिल्टर रीसेट करें।')}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
