import React, { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Link } from 'react-router-dom'
import { useLang } from '../contexts/LanguageContext'
import { useAuth } from '../contexts/AuthContext'
import { useComplaints } from '../contexts/ComplaintContext'
import { OFFICIALS, CATEGORIES, WARDS, COMPLAINT_STAGES, Complaint } from '../data/constants'
import {
  ShieldCheck, Wrench, Send, AlertTriangle, CheckCircle2,
  Phone, MessageSquare, Camera, Sparkles, Filter,
  ArrowRight, Landmark, Lock, LogIn
} from 'lucide-react'

export default function AdminDesk() {
  const { t, lang } = useLang()
  const { user, isOfficial } = useAuth()
  const { complaints, updateComplaint } = useComplaints()

  const [selectedComplaintId, setSelectedComplaintId] = useState<string>(complaints[0]?.id || '')
  const [assignedOfficer, setAssignedOfficer] = useState(OFFICIALS[2]?.name || '')
  const [assignedPhone, setAssignedPhone] = useState(OFFICIALS[2]?.phone || '')
  const [atrNotes, setAtrNotes] = useState('')
  const [materialsUsed, setMaterialsUsed] = useState('')
  const [newStage, setNewStage] = useState<number>(4)
  const [toastMessage, setToastMessage] = useState('')

  const activeComplaint = complaints.find(c => c.id === selectedComplaintId) || complaints[0]

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 4500)
  }

  // Handle Dispatch Field Officer
  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeComplaint) return

    updateComplaint(activeComplaint.id, {
      stage: 3,
      status: 'active',
      assignedOfficer,
      assignedOfficerPhone: assignedPhone
    })

    showToast(
      `📩 SMS Sent to ${activeComplaint.citizenPhone}: e-Gram Samadhan - Officer ${assignedOfficer} (+91 ${assignedPhone}) has been assigned to your complaint ${activeComplaint.token}.`
    )
  }

  // Handle Submit ATR (Action Taken Report)
  const handleSubmitAtr = (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeComplaint || !atrNotes) return

    updateComplaint(activeComplaint.id, {
      stage: 5,
      status: 'resolved',
      atrNotes,
      materialsUsed: materialsUsed || 'Standard maintenance kits',
      repairPhoto: 'post-repair-verified'
    })

    showToast(
      `📩 SMS Sent to ${activeComplaint.citizenPhone}: e-Gram Samadhan - Grievance ${activeComplaint.token} has been RESOLVED. Please verify quality on portal.`
    )
    setAtrNotes('')
    setMaterialsUsed('')
  }

  // Handle Escalation to BDO
  const handleEscalate = () => {
    if (!activeComplaint) return

    updateComplaint(activeComplaint.id, {
      status: 'escalated',
      escalatedTo: 'Block Development Officer (BDO), Vikas Nagar Block, Sitapur'
    })

    showToast(
      `🚨 Escalation Notice Dispatched to BDO Office & SMS Sent to Citizen (${activeComplaint.citizenPhone}).`
    )
  }

  // Handle stage change directly
  const handleStageChange = (stageNum: number) => {
    if (!activeComplaint) return
    updateComplaint(activeComplaint.id, {
      stage: stageNum,
      status: stageNum >= 5 ? 'resolved' : 'active'
    })
    showToast(t(`Grievance updated to Stage ${stageNum}`, `शिकायत चरण ${stageNum} में अपडेट की गई`))
  }

  if (!isOfficial) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {t('Panchayat Official Authorization Required', 'ग्राम पंचायत अधिकारी प्रमाणीकरण आवश्यक')}
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          {t(
            'The Administrative Desk is restricted to Gram Pradhan, Panchayat Sachiv, and authorized village technicians.',
            'प्रशासनिक डेस्क केवल ग्राम प्रधान, पंचायत सचिव एवं अधिकृत ग्राम कर्मचारियों हेतु सुरक्षित है।'
          )}
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-6 py-3 bg-india-green hover:bg-india-green-dark text-white font-bold text-sm rounded-xl shadow-md transition-all"
        >
          <LogIn className="w-4 h-4" />
          <span>{t('Login as Panchayat Official', 'पंचायत अधिकारी के रूप में लॉगिन करें')}</span>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Toast Notification for SMS Dispatch */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[90%] bg-gray-900 text-white px-5 py-3.5 rounded-xl shadow-2xl text-xs sm:text-sm font-mono border border-gray-700"
          >
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-saffron shrink-0 mt-0.5" />
              <p className="leading-relaxed">{toastMessage}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            {t('Administrative Control Room', 'प्रशासनिक नियंत्रण कक्ष')}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {t('Panchayat Sachiv & Officers Desk', 'पंचायत सचिव एवं अधिकारी कार्यतालिका')}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            {t(
              'Logged in as: ',
              'लॉगिन प्रयोक्ता: '
            )}
            <span className="font-bold text-gray-800">{user?.name}</span> ({user?.type === 'official' ? user.roleName : 'Sachiv'})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 rounded-xl text-xs font-bold text-india-green">
            <span className="w-2 h-2 rounded-full bg-india-green animate-ping" />
            {t('NIC SMS Gateway Online', 'NIC SMS गेटवे सक्रिय')}
          </span>
        </div>
      </div>

      {/* Main split workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Complaint Inbox (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
            <h2 className="text-sm font-bold text-gray-900">
              {t('Grievance Queue', 'शिकायत कतार')} ({complaints.length})
            </h2>
            <span className="text-xs text-gray-400">{t('Select case to act', 'कार्यवाही हेतु चुनें')}</span>
          </div>

          <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
            {complaints.map(c => {
              const isSelected = c.id === activeComplaint?.id
              const cat = CATEGORIES.find(cat => cat.id === c.category)
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedComplaintId(c.id)}
                  className={`w-full p-4 rounded-xl text-left border transition-all ${
                    isSelected
                      ? 'border-saffron bg-saffron/5 ring-2 ring-saffron/30 shadow-xs'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-mono font-bold text-saffron-dark">{c.token}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      c.status === 'resolved'
                        ? 'bg-green-100 text-green-800'
                        : c.status === 'escalated'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                    }`}>
                      {c.status}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-gray-900 truncate">
                    {t(c.title, c.titleHi)}
                  </h3>

                  <div className="flex items-center justify-between text-[11px] text-gray-500 mt-2">
                    <span>Ward {c.ward} • {cat ? t(cat.name, cat.nameHi) : c.category}</span>
                    <span className="font-semibold text-gray-700">Stage {c.stage}/6</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right Column: Case Management & ATR Filing (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {activeComplaint ? (
            <>
              {/* Selected Case Overview */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <span className="font-mono text-xs font-extrabold text-saffron-dark tracking-wide block">
                      {activeComplaint.token}
                    </span>
                    <h2 className="text-lg font-bold text-gray-900 mt-1">
                      {t(activeComplaint.title, activeComplaint.titleHi)}
                    </h2>
                    <p className="text-xs text-gray-600 mt-1">{activeComplaint.description}</p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className="text-[10px] text-gray-400 uppercase block">{t('Citizen Mobile', 'नागरिक मोबाइल')}</span>
                    <span className="font-mono text-sm font-bold text-gray-800">+91 {activeComplaint.citizenPhone}</span>
                  </div>
                </div>

                {/* Quick Stage Slider */}
                <div className="pt-4">
                  <label className="text-xs font-bold text-gray-700 mb-2 block">
                    {t('Direct Stage Progression (Click to Override):', 'सीधा चरण परिवर्तन (क्लिक करें):')}
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {COMPLAINT_STAGES.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleStageChange(s.id)}
                        className={`py-2 px-1 text-[11px] font-bold rounded-lg border text-center transition-all ${
                          activeComplaint.stage === s.id
                            ? 'bg-chakra-blue text-white border-chakra-blue shadow-xs'
                            : activeComplaint.stage > s.id
                              ? 'bg-green-50 text-india-green border-green-200'
                              : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        {s.id}. {t(s.name, s.nameHi)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Section 1: Dispatch Field Officer */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-4 text-purple-700">
                  <Wrench className="w-5 h-5" />
                  <h3 className="font-bold text-sm text-gray-900">
                    {t('Dispatch Ground Field Officer / Technician', 'क्षेत्रीय कर्मचारी / तकनीशियन को कार्य सौंपें')}
                  </h3>
                </div>

                <form onSubmit={handleDispatch} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-700 mb-1 block">
                        {t('Select Technician / Official', 'कर्मचारी चुनें')}
                      </label>
                      <select
                        value={assignedOfficer}
                        onChange={e => {
                          const off = OFFICIALS.find(o => o.name === e.target.value)
                          setAssignedOfficer(e.target.value)
                          if (off) setAssignedPhone(off.phone)
                        }}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:border-purple-600 outline-none bg-white"
                      >
                        {OFFICIALS.map(o => (
                          <option key={o.name} value={o.name}>
                            {t(o.name, o.nameHi)} ({t(o.role, o.roleHi)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-gray-700 mb-1 block">
                        {t('Assigned Contact Phone', 'संपर्क मोबाइल संख्या')}
                      </label>
                      <input
                        type="tel"
                        value={assignedPhone}
                        onChange={e => setAssignedPhone(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-mono focus:border-purple-600 outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t('Dispatch Technician & Send SMS Alert', 'कर्मचारी नियुक्त करें एवं SMS भेजें')}</span>
                  </button>
                </form>
              </div>

              {/* Action Section 2: Submit Action Taken Report (ATR) */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-4 text-india-green">
                  <CheckCircle2 className="w-5 h-5" />
                  <h3 className="font-bold text-sm text-gray-900">
                    {t('File Action Taken Report (ATR) & Mark Resolved', 'कार्रवाई रिपोर्ट (ATR) दर्ज करें एवं निस्तारित घोषित करें')}
                  </h3>
                </div>

                <form onSubmit={handleSubmitAtr} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-700 mb-1 block">
                      {t('Official Resolution Notes & Ground Findings', 'निस्तारण विवरण एवं क्षेत्रीय निष्कर्ष')} <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={atrNotes}
                      onChange={e => setAtrNotes(e.target.value)}
                      placeholder={t('e.g. Broken valve replaced, water chlorinated, supply restored to 40 houses...', 'उदा. खराब वाल्व बदला गया, क्लोरीनेशन किया गया, 40 घरों को पेयजल आपूर्ति बहाल...')}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:border-india-green outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-700 mb-1 block">
                      {t('Materials Used / Replaced (Gram Panchayat Inventory)', 'प्रयुक्त सामग्री / पुर्जे (स्टॉक रजिस्टर)')}
                    </label>
                    <input
                      type="text"
                      value={materialsUsed}
                      onChange={e => setMaterialsUsed(e.target.value)}
                      placeholder={t('e.g., 2 Inch GI Coupling, 5kg Bleaching Powder', 'उदा. 2 इंच जीआई कपलिंग, 5 किग्रा ब्लीचिंग पाउडर')}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:border-india-green outline-none"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="submit"
                      disabled={!atrNotes.trim()}
                      className="flex-1 py-3 bg-india-green hover:bg-india-green-dark text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 transition-all"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t('Submit ATR & Close Grievance (SMS Citizen)', 'ATR दर्ज करें एवं शिकायत निस्तारित करें')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleEscalate}
                      className="px-4 py-3 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
                    >
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                      <span>{t('Escalate to BDO', 'BDO को प्रेषित करें')}</span>
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="p-12 bg-white rounded-2xl border border-gray-200 text-center text-gray-400">
              {t('Select a complaint from queue', 'कतार से कोई शिकायत चुनें')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
