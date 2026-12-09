import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useLang } from '../contexts/LanguageContext'
import { useAuth } from '../contexts/AuthContext'
import { useComplaints } from '../contexts/ComplaintContext'
import { COMPLAINT_STAGES, CATEGORIES, WARDS, Complaint } from '../data/constants'
import {
  Search, Phone, User, Calendar, MapPin, CheckCircle2,
  Clock, AlertTriangle, ArrowRight, Star, RotateCcw,
  FastForward, ShieldCheck, Wrench, Sparkles, FileText,
  Camera, Check, MessageSquare
} from 'lucide-react'

export default function TrackComplaint() {
  const { t, lang } = useLang()
  const { user } = useAuth()
  const { complaints, advanceStage, updateComplaint, getByToken } = useComplaints()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null)
  const [feedbackRating, setFeedbackRating] = useState(5)
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  // Default to first active complaint or user's complaint
  useEffect(() => {
    if (user?.type === 'citizen') {
      const mine = complaints.find(c => c.citizenPhone === user.phone)
      if (mine) {
        setSelectedComplaint(mine)
        setSearchQuery(mine.token)
        return
      }
    }
    if (!selectedComplaint && complaints.length > 0) {
      setSelectedComplaint(complaints[0])
      setSearchQuery(complaints[0].token)
    }
  }, [user, complaints])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const query = searchQuery.trim()
    if (!query) return

    // Search by token or phone
    const match = complaints.find(c =>
      c.token.toLowerCase() === query.toLowerCase() ||
      c.citizenPhone.includes(query)
    )

    if (match) {
      setSelectedComplaint(match)
      setFeedbackSubmitted(false)
    } else {
      setToastMessage(t('No grievance found for this Token / Mobile.', 'इस टोकन अथवा मोबाइल नंबर पर कोई शिकायत नहीं मिली।'))
      setTimeout(() => setToastMessage(''), 4000)
    }
  }

  const handleAdvance = () => {
    if (!selectedComplaint) return
    advanceStage(selectedComplaint.id)
    // Update local selected state
    const updated = complaints.find(c => c.id === selectedComplaint.id)
    if (updated) {
      const nextStage = Math.min(6, updated.stage + 1)
      setSelectedComplaint({
        ...updated,
        stage: nextStage,
        status: nextStage >= 5 ? 'resolved' : 'active'
      })
      setToastMessage(t(`Demo: Advanced stage to Stage ${nextStage}!`, `डेमो: चरण ${nextStage} पर लाइव आगे बढ़ाया गया!`))
      setTimeout(() => setToastMessage(''), 3000)
    }
  }

  const handleCitizenRating = (stars: number) => {
    if (!selectedComplaint) return
    setFeedbackRating(stars)
    updateComplaint(selectedComplaint.id, { rating: stars, stage: 6 })
    setSelectedComplaint(prev => prev ? { ...prev, rating: stars, stage: 6 } : null)
    setFeedbackSubmitted(true)
  }

  const handleReopen = () => {
    if (!selectedComplaint) return
    updateComplaint(selectedComplaint.id, {
      stage: 3,
      status: 'active',
      atrNotes: 'Reopened by citizen due to incomplete work. Reassigned for reinspection.'
    })
    setSelectedComplaint(prev => prev ? { ...prev, stage: 3, status: 'active' } : null)
    setToastMessage(t('Grievance Reopened! Reassigned to field officer.', 'शिकायत पुनः खोली गई! अधिकारी को पुनः नियुक्त किया गया।'))
    setTimeout(() => setToastMessage(''), 4000)
  }

  const myComplaints = user?.type === 'citizen'
    ? complaints.filter(c => c.citizenPhone === user.phone)
    : []

  const currentCat = selectedComplaint ? CATEGORIES.find(c => c.id === selectedComplaint.category) : null
  const currentWard = selectedComplaint ? WARDS.find(w => w.id === selectedComplaint.ward) : null

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-2xl text-sm font-semibold flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-saffron" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header & Search */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {t('Live Grievance Redressal Tracker', 'लाइव शिकायत निवारण ट्रैकर')}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {t('Transparent 6-stage lifecycle tracking for Rampur Gram Panchayat', 'रामपुर ग्राम पंचायत हेतु 6-चरणीय पारदर्शी निवारण व्यवस्था')}
            </p>
          </div>

          {/* Quick Demo Switcher */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleAdvance}
              disabled={!selectedComplaint || selectedComplaint.stage >= 6}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md disabled:opacity-40 transition-all"
            >
              <FastForward className="w-4 h-4" />
              <span>{t('Demo: Advance Stage Live', 'डेमो: अगला चरण लाइव बढ़ाएं')}</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('Enter Token ID (e.g. GP-2026-W04-8921) or 10-digit mobile...', 'टोकन संख्या (उदा. GP-2026-W04-8921) या 10-अंकीय मोबाइल नंबर दर्ज करें...')}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-300 text-sm font-medium focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3.5 bg-saffron hover:bg-saffron-dark text-white font-bold text-sm rounded-xl transition-all shadow-sm"
          >
            {t('Search Status', 'स्थिति खोजें')}
          </button>
        </form>

        {/* My Complaints Quick Bar if citizen */}
        {user?.type === 'citizen' && myComplaints.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-gray-500">
              {t('My Filed Complaints:', 'मेरी दर्ज शिकायतें:')}
            </span>
            {myComplaints.map(c => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedComplaint(c)
                  setSearchQuery(c.token)
                }}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                  selectedComplaint?.id === c.id
                    ? 'bg-saffron text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {c.token}
              </button>
            ))}
          </div>
        )}

        {/* Quick Sample Selector */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto text-xs text-gray-500">
          <span className="shrink-0">{t('Try Samples:', 'नमूना देखें:')}</span>
          {complaints.slice(0, 4).map(c => (
            <button
              key={c.id}
              onClick={() => {
                setSelectedComplaint(c)
                setSearchQuery(c.token)
              }}
              className="shrink-0 px-2.5 py-1 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded border border-gray-200 font-mono text-[11px]"
            >
              {c.token} ({COMPLAINT_STAGES.find(s => s.id === c.stage)?.name})
            </button>
          ))}
        </div>
      </div>

      {/* Main Grievance Details View */}
      {selectedComplaint ? (
        <div className="space-y-6">
          {/* Card Top Details */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-3">
                  <span className="text-xl sm:text-2xl font-mono font-extrabold text-saffron-dark tracking-wide">
                    {selectedComplaint.token}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    selectedComplaint.status === 'resolved'
                      ? 'bg-green-100 text-green-800'
                      : selectedComplaint.status === 'escalated'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                  }`}>
                    {selectedComplaint.status}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 mt-2">
                  {t(selectedComplaint.title, selectedComplaint.titleHi)}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedComplaint.description}
                </p>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <span className="text-xs text-gray-400 block">{t('SLA Timeline', 'SLA समयसीमा')}</span>
                <span className="text-sm font-bold text-gray-800">
                  {currentCat?.slaHours} {t('Hours Standard', 'घंटे का मानक')}
                </span>
                <span className="text-xs text-india-green font-semibold block mt-0.5">
                  ✓ {t('Within Target SLA', 'समयसीमा के भीतर')}
                </span>
              </div>
            </div>

            {/* Meta Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 text-xs">
              <div>
                <span className="text-gray-400 block">{t('Category', 'श्रेणी')}</span>
                <span className="font-bold text-gray-800">{currentCat ? t(currentCat.name, currentCat.nameHi) : selectedComplaint.category}</span>
              </div>
              <div>
                <span className="text-gray-400 block">{t('Location', 'स्थान')}</span>
                <span className="font-bold text-gray-800">
                  Ward {selectedComplaint.ward} ({currentWard ? t(currentWard.name, currentWard.nameHi) : ''})
                </span>
              </div>
              <div>
                <span className="text-gray-400 block">{t('Filed By', 'शिकायतकर्ता')}</span>
                <span className="font-bold text-gray-800">
                  {selectedComplaint.isAnonymous ? t('Anonymous Citizen', 'गुमनाम नागरिक') : selectedComplaint.citizenName}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block">{t('Registered Date', 'दर्ज दिनांक')}</span>
                <span className="font-bold text-gray-800">
                  {new Date(selectedComplaint.filedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>

          {/* 6-Stage Progress Stepper */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-bold text-gray-900">
                {t('Grievance Redressal Progress (6-Stage Verification)', 'शिकायत निवारण प्रगति (6-स्तरीय सत्यापन)')}
              </h3>
              <span className="text-xs font-semibold px-2.5 py-1 bg-gray-100 rounded-full text-gray-700">
                {t(`Stage ${selectedComplaint.stage} of 6`, `चरण ${selectedComplaint.stage} / 6`)}
              </span>
            </div>

            {/* Stepper Desktop & Mobile */}
            <div className="relative">
              {/* Connector line */}
              <div className="hidden sm:block absolute top-5 left-6 right-6 h-1 bg-gray-200 -z-0">
                <div
                  className="h-1 bg-gradient-to-r from-saffron to-india-green transition-all duration-500"
                  style={{ width: `${((selectedComplaint.stage - 1) / 5) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 relative z-10">
                {COMPLAINT_STAGES.map((stage, idx) => {
                  const isCompleted = selectedComplaint.stage > stage.id
                  const isCurrent = selectedComplaint.stage === stage.id
                  const isPending = selectedComplaint.stage < stage.id

                  return (
                    <div key={stage.id} className="flex sm:flex-col items-center sm:items-center gap-3 sm:gap-2">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 transition-all ${
                        isCompleted
                          ? 'bg-india-green text-white shadow-md'
                          : isCurrent
                            ? 'bg-saffron text-white ring-4 ring-saffron/20 shadow-lg scale-110'
                            : 'bg-gray-100 text-gray-400 border border-gray-200'
                      }`}>
                        {isCompleted ? <Check className="w-5 h-5" /> : stage.id}
                      </div>

                      <div className="text-left sm:text-center">
                        <p className={`text-xs font-bold leading-tight ${
                          isCurrent ? 'text-saffron-dark' : isCompleted ? 'text-gray-900' : 'text-gray-400'
                        }`}>
                          {t(stage.name, stage.nameHi)}
                        </p>
                        <span className="text-[10px] text-gray-400 block mt-0.5">
                          {isCompleted
                            ? t('Done', 'पूर्ण')
                            : isCurrent
                              ? t('In Progress', 'प्रगति पर')
                              : t('Pending', 'प्रतीक्षित')}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Dynamic Stage Details Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Stage 3: Field Officer Assigned Card */}
            {selectedComplaint.stage >= 3 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4 text-purple-700">
                  <Wrench className="w-5 h-5" />
                  <h4 className="font-bold text-sm text-gray-900">
                    {t('Assigned Ground Technician / Officer', 'नियुक्त क्षेत्रीय कर्मचारी / अधिकारी')}
                  </h4>
                </div>

                <div className="bg-purple-50/60 border border-purple-200 rounded-xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-purple-600 text-white font-bold text-lg flex items-center justify-center shrink-0">
                    {selectedComplaint.assignedOfficer ? selectedComplaint.assignedOfficer.charAt(0) : 'M'}
                  </div>
                  <div>
                    <h5 className="font-bold text-gray-900 text-sm">
                      {selectedComplaint.assignedOfficer || 'Maheshwar Prasad (Jal Mitra)'}
                    </h5>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {t('Authorized GP Maintenance Personnel', 'अधिकृत ग्राम पंचायत तकनीशियन')}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <a
                        href={`tel:${selectedComplaint.assignedOfficerPhone || '9876543212'}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-purple-300 rounded-lg text-xs font-bold text-purple-700 hover:bg-purple-100"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{selectedComplaint.assignedOfficerPhone || '9876543212'}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Stage 5: Action Taken Report (ATR) */}
            {selectedComplaint.stage >= 5 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4 text-india-green">
                  <ShieldCheck className="w-5 h-5" />
                  <h4 className="font-bold text-sm text-gray-900">
                    {t('Action Taken Report (ATR) Filed', 'कार्रवाई रिपोर्ट (ATR) दर्ज')}
                  </h4>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-green-50 rounded-xl border border-green-200">
                    <span className="font-bold text-green-900 block mb-1">
                      {t('Technician Findings & Redressal:', 'तकनीशियन की टिप्पणी एवं कार्य:')}
                    </span>
                    <p className="text-gray-700">
                      {selectedComplaint.atrNotes || t('Site inspected, damaged components replaced, water flow restored and chlorinated.', 'स्थल निरीक्षण किया गया, खराब पुर्जे बदले गए, जल प्रवाह सुचारू किया गया।')}
                    </p>
                  </div>

                  {selectedComplaint.materialsUsed && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                      <span className="font-bold text-gray-800 block mb-1">
                        {t('Materials Used / Replaced:', 'उपयोग की गई सामग्री:')}
                      </span>
                      <p className="font-mono text-gray-700">{selectedComplaint.materialsUsed}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-india-green font-bold pt-1">
                    <Camera className="w-4 h-4" />
                    <span>{t('Post-Repair Photo Verified by Sachiv', 'सचिव द्वारा मरम्मत उपरांत फोटो सत्यापित')}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Stage 6: Citizen Verification & Rating */}
            {selectedComplaint.stage >= 5 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm md:col-span-2">
                <div className="flex items-center gap-2 mb-3 text-saffron">
                  <Star className="w-5 h-5 fill-saffron" />
                  <h4 className="font-bold text-sm text-gray-900">
                    {t('Stage 6: Citizen Redressal Verification & Social Audit', 'चरण 6: नागरिक सत्यापन एवं संतुष्टि फीडबैक')}
                  </h4>
                </div>

                <p className="text-xs text-gray-600 mb-4">
                  {t(
                    'As per Gram Panchayat accountability norms, a complaint is only closed after the citizen confirms work quality.',
                    'पंचायती राज मानकों के अनुसार, जब तक नागरिक संतुष्टि नहीं देता तब तक शिकायत बंद नहीं मानी जाती।'
                  )}
                </p>

                {selectedComplaint.rating || feedbackSubmitted ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-8 h-8 text-india-green" />
                      <div>
                        <p className="font-bold text-sm text-gray-900">
                          {t('Citizen Confirmed & Grievance Closed', 'नागरिक द्वारा कार्य सत्यापित एवं शिकायत बंद')}
                        </p>
                        <p className="text-xs text-gray-600">
                          {t(`Citizen satisfaction rating: ${selectedComplaint.rating || feedbackRating} out of 5 stars`, `नागरिक संतुष्टि रेटिंग: ${selectedComplaint.rating || feedbackRating} / 5 स्टार`)}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1 text-saffron">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} className={`w-5 h-5 ${s <= (selectedComplaint.rating || feedbackRating) ? 'fill-saffron' : 'text-gray-300'}`} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <div>
                      <p className="text-xs font-bold text-gray-800">
                        {t('Are you satisfied with the work done on ground?', 'क्या आप किए गए कार्य से संतुष्ट हैं?')}
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            onClick={() => handleCitizenRating(star)}
                            className="p-1 hover:scale-125 transition-transform"
                          >
                            <Star className={`w-6 h-6 ${star <= feedbackRating ? 'text-saffron fill-saffron' : 'text-gray-300'}`} />
                          </button>
                        ))}
                        <span className="text-xs font-bold text-gray-600 ml-2">{feedbackRating} / 5</span>
                      </div>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => handleCitizenRating(feedbackRating)}
                        className="flex-1 sm:flex-none px-4 py-2 bg-india-green hover:bg-india-green-dark text-white text-xs font-bold rounded-xl transition-all shadow-sm"
                      >
                        {t('Confirm Satisfaction & Close', 'संतुष्ट हूँ — शिकायत बंद करें')}
                      </button>
                      <button
                        onClick={handleReopen}
                        className="flex-1 sm:flex-none px-4 py-2 bg-white border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl transition-all"
                      >
                        <RotateCcw className="w-3.5 h-3.5 inline mr-1" />
                        {t('Reopen Grievance', 'पुनः खोलें (असंतुष्ट)')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="font-bold text-gray-800 text-base">
            {t('No Grievance Selected', 'कोई शिकायत चयनित नहीं है')}
          </h3>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            {t('Enter your 10-digit mobile number or official Token ID above to inspect live stage progression.', 'लाइव स्थिति देखने हेतु ऊपर अपना मोबाइल नंबर अथवा टोकन संख्या दर्ज करें।')}
          </p>
        </div>
      )}
    </div>
  )
}
