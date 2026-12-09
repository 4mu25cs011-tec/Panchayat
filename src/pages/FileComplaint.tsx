import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useLang } from '../contexts/LanguageContext'
import { useAuth } from '../contexts/AuthContext'
import { useComplaints } from '../contexts/ComplaintContext'
import { CATEGORIES, WARDS, Complaint } from '../data/constants'
import {
  FileEdit, Mic, MapPinned, Camera, EyeOff, Eye,
  Send, Printer, QrCode, CheckCircle2,
  Sparkles, X, Upload, AlertCircle, ArrowLeft,
  Volume2
} from 'lucide-react'

const photoPresets = [
  { id: 'broken-handpump', label: 'Broken Handpump', labelHi: 'टूटा हैंडपम्प', emoji: '🔧' },
  { id: 'fused-streetlight', label: 'Fused Streetlight', labelHi: 'फ्यूज़ स्ट्रीटलाइट', emoji: '💡' },
  { id: 'clogged-drain', label: 'Clogged Drain', labelHi: 'बंद नाली', emoji: '🚰' },
  { id: 'damaged-pavement', label: 'Damaged Pavement', labelHi: 'टूटा खरंजा', emoji: '🛤️' },
]

export default function FileComplaint() {
  const { t, lang } = useLang()
  const { user } = useAuth()
  const { addComplaint } = useComplaints()

  const [category, setCategory] = useState('water')
  const [ward, setWard] = useState(user?.type === 'citizen' ? user.ward : 1)
  const [locality, setLocality] = useState('')
  const [landmark, setLandmark] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [citizenName, setCitizenName] = useState(user?.type === 'citizen' ? user.name : '')
  const [citizenPhone, setCitizenPhone] = useState(user?.type === 'citizen' ? user.phone : '')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [photo, setPhoto] = useState('broken-handpump')
  const [isVoiceActive, setIsVoiceActive] = useState(false)
  const [voiceTranscriptIndex, setVoiceTranscriptIndex] = useState(0)
  const [gpsCapturing, setGpsCapturing] = useState(false)
  const [gpsCoords, setGpsCoords] = useState({ lat: 27.5684, lng: 80.6821 })
  const [gpsSet, setGpsSet] = useState(false)
  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null)

  // Sync if citizen user logs in
  useEffect(() => {
    if (user?.type === 'citizen') {
      if (!citizenName) setCitizenName(user.name)
      if (!citizenPhone) setCitizenPhone(user.phone)
      setWard(user.ward)
    }
  }, [user])

  const voiceDemos = [
    {
      cat: 'water',
      title: 'Water leaking from community handpump',
      titleHi: 'सामुदायिक हैंडपम्प से गंदा पानी और रिसाव',
      desc: 'The handpump near primary school has been broken for 4 days. Iron rod is damaged and 40 families are without clean water.',
      descHi: 'प्राथमिक विद्यालय के पास वाला हैंडपम्प 4 दिन से खराब है। हत्था टूटा है और 40 घरों को पीने का पानी नहीं मिल रहा।'
    },
    {
      cat: 'electricity',
      title: 'Main chaupal streetlight fused',
      titleHi: 'मुख्य चौपाल की स्ट्रीटलाइट फ्यूज हो गई है',
      desc: 'Pole number 14 lamp has been non-functional since last rainstorm. Women and elderly facing danger walking at night.',
      descHi: 'खम्भा संख्या 14 की लाइट पिछली बारिश से बंद पड़ी है। रात में महिलाओं और बुजुर्गों को निकलने में परेशानी हो रही है।'
    },
    {
      cat: 'sanitation',
      title: 'Overflowing drain behind Panchayat Bhawan',
      titleHi: 'पंचायत भवन के पीछे नाली जाम और दुर्गंध',
      desc: 'Heavy silt and plastic waste has choked the open drain. Foul smell and mosquitoes threatening health in surrounding houses.',
      descHi: 'नाली में कचरा फंसने से गंदा पानी सड़क पर बह रहा है। बहुत बदबू आ रही है और डेंगू व मच्छरों का खतरा बढ़ गया है।'
    }
  ]

  const handleVoiceInput = () => {
    setIsVoiceActive(true)
    const sample = voiceDemos[voiceTranscriptIndex % voiceDemos.length]
    setVoiceTranscriptIndex(prev => prev + 1)

    setTimeout(() => {
      setCategory(sample.cat)
      setTitle(lang === 'hi' ? sample.titleHi : sample.title)
      setDescription(lang === 'hi' ? sample.descHi : sample.desc)
      setIsVoiceActive(false)
    }, 1800)
  }

  const handleGpsCapture = () => {
    setGpsCapturing(true)
    setTimeout(() => {
      const lat = 27.5684 + (Math.random() * 0.008 - 0.004)
      const lng = 80.6821 + (Math.random() * 0.008 - 0.004)
      setGpsCoords({ lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) })
      setGpsSet(true)
      setGpsCapturing(false)
    }, 1200)
  }

  const generateToken = () => {
    const yr = new Date().getFullYear()
    const wPad = String(ward).padStart(2, '0')
    const randNum = Math.floor(1000 + Math.random() * 9000)
    return `GP-${yr}-W${wPad}-${randNum}`
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !description || !citizenName || !citizenPhone) return

    const token = generateToken()
    const now = new Date().toISOString()
    const newComplaint: Complaint = {
      id: String(Date.now()),
      token,
      title: title,
      titleHi: title,
      description,
      category,
      ward,
      locality: locality || (WARDS.find(w => w.id === ward)?.name || 'Ward Area'),
      landmark: landmark || 'Panchayat Area',
      citizenName: isAnonymous ? 'Anonymous Citizen' : citizenName,
      citizenPhone,
      isAnonymous,
      gpsCoords: gpsSet ? gpsCoords : { lat: 27.5684, lng: 80.6821 },
      photo: photo || 'broken-handpump',
      stage: 1,
      status: 'active',
      filedAt: now,
      updatedAt: now,
    }

    addComplaint(newComplaint)
    setSubmittedComplaint(newComplaint)
  }

  const catInfo = CATEGORIES.find(c => c.id === (submittedComplaint ? submittedComplaint.category : category))
  const selectedWardObj = WARDS.find(w => w.id === (submittedComplaint ? submittedComplaint.ward : ward))

  if (submittedComplaint) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-india-green to-emerald-700 p-6 text-center text-white no-print">
            <CheckCircle2 className="w-16 h-16 mx-auto mb-2" />
            <h2 className="text-2xl font-bold">
              {t('Grievance Registered Successfully!', 'शिकायत सफलतापूर्वक दर्ज हुई!')}
            </h2>
            <p className="text-green-100 text-sm mt-1">
              {t('Official Token Generated & Sent via SMS', 'सरकारी टोकन जनरेट हुआ एवं SMS प्रेषित किया गया')}
            </p>
          </div>

          {/* Printable Acknowledgment Slip */}
          <div className="p-8 border-b border-gray-200" id="official-slip">
            <div className="flex items-center justify-between border-b-2 border-dashed border-gray-300 pb-4 mb-6">
              <div>
                <p className="text-xs uppercase font-extrabold tracking-widest text-saffron-dark">
                  {t('Government of Uttar Pradesh', 'उत्तर प्रदेश सरकार')}
                </p>
                <h3 className="text-xl font-bold text-gray-900">
                  {t('Jan Seva Kendra Acknowledgment Slip', 'जन सेवा केन्द्र — शिकायत पावती रसीद')}
                </h3>
                <p className="text-xs text-gray-500">
                  {t('Rampur Gram Panchayat | LGD Code: LGD-248190', 'रामपुर ग्राम पंचायत | LGD कोड: LGD-248190')}
                </p>
              </div>
              <div className="text-right">
                <span className="inline-block px-2 py-1 bg-gray-100 rounded text-[10px] font-mono font-bold text-gray-700">
                  FORM GP-SAMADHAN-01
                </span>
              </div>
            </div>

            {/* Token Highlight */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-amber-800 uppercase tracking-wide">
                  {t('Official Tracking Token ID', 'आधिकारिक ट्रैकिंग टोकन संख्या')}
                </span>
                <p className="text-2xl sm:text-3xl font-mono font-extrabold text-saffron-dark tracking-wider">
                  {submittedComplaint.token}
                </p>
              </div>
              <div className="text-center sm:text-right">
                <span className="text-xs text-gray-500 block">{t('Citizen Charter SLA', 'नागरिक अधिकार पत्र SLA')}</span>
                <span className="text-lg font-bold text-india-green">
                  {catInfo?.slaHours} {t('Hours Resolution', 'घंटे में निस्तारण')}
                </span>
              </div>
            </div>

            {/* Meta Table */}
            <div className="grid grid-cols-2 gap-4 text-sm mb-6 pb-6 border-b border-gray-100">
              <div>
                <span className="text-xs text-gray-400 block">{t('Citizen Name', 'नागरिक का नाम')}</span>
                <p className="font-semibold text-gray-800">
                  {submittedComplaint.isAnonymous ? t('Anonymous', 'गुमनाम') : submittedComplaint.citizenName}
                </p>
              </div>
              <div>
                <span className="text-xs text-gray-400 block">{t('Contact Number', 'संपर्क संख्या')}</span>
                <p className="font-mono font-semibold text-gray-800">
                  +91 {submittedComplaint.citizenPhone.slice(0, 5)} {submittedComplaint.citizenPhone.slice(5)}
                </p>
              </div>
              <div>
                <span className="text-xs text-gray-400 block">{t('Ward & Locality', 'वार्ड एवं मोहल्ला')}</span>
                <p className="font-semibold text-gray-800">
                  Ward {submittedComplaint.ward} ({selectedWardObj ? t(selectedWardObj.name, selectedWardObj.nameHi) : ''}) — {submittedComplaint.locality}
                </p>
              </div>
              <div>
                <span className="text-xs text-gray-400 block">{t('Grievance Category', 'शिकायत श्रेणी')}</span>
                <p className="font-semibold text-gray-800">
                  {catInfo ? t(catInfo.name, catInfo.nameHi) : submittedComplaint.category}
                </p>
              </div>
              <div>
                <span className="text-xs text-gray-400 block">{t('Filing Date & Time', 'दर्ज करने का समय')}</span>
                <p className="font-semibold text-gray-800">
                  {new Date(submittedComplaint.filedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              </div>
              <div>
                <span className="text-xs text-gray-400 block">{t('Geo-Tag Coordinates', 'जियो-टैग निर्देशांक')}</span>
                <p className="font-mono text-xs text-gray-700">
                  {submittedComplaint.gpsCoords.lat}° N, {submittedComplaint.gpsCoords.lng}° E
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="mb-6">
              <span className="text-xs text-gray-400 block mb-1">{t('Complaint Summary', 'शिकायत का विवरण')}</span>
              <p className="text-sm font-bold text-gray-900 mb-1">{submittedComplaint.title}</p>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                {submittedComplaint.description}
              </p>
            </div>

            {/* QR Code and Seals */}
            <div className="flex items-center justify-between pt-4 border-t border-dashed border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-20 h-20 bg-gray-50 border border-gray-300 rounded-lg flex flex-col items-center justify-center p-2">
                  <QrCode className="w-12 h-12 text-gray-700" />
                  <span className="text-[8px] font-mono text-gray-500 mt-1">VERIFIED</span>
                </div>
                <div className="text-xs text-gray-500">
                  <p className="font-semibold text-gray-700">{t('Real-time Redressal QR', 'त्वरित ट्रैकिंग क्यूआर')}</p>
                  <p>{t('Scan to view live lifecycle stage', 'लाइव स्थिति देखने हेतु स्कैन करें')}</p>
                  <p className="font-mono text-[10px] text-gray-400 mt-0.5">https://egram.up.gov.in/t/{submittedComplaint.token}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="inline-block border-2 border-indigo-700 text-indigo-800 font-bold px-3 py-1 rounded text-xs uppercase tracking-wider transform -rotate-3">
                  {t('E-SEALED GP RAMPUR', 'ई-हस्ताक्षरित ग्रा.पं. रामपुर')}
                </div>
                <p className="text-[10px] text-gray-400 mt-2">{t('System Generated Document', 'सिस्टम जनरेटेड पावती')}</p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="p-6 bg-gray-50 flex flex-col sm:flex-row gap-3 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 py-3 px-4 bg-white border border-gray-300 text-gray-800 font-semibold rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-gray-100 shadow-sm"
            >
              <Printer className="w-4 h-4 text-gray-600" />
              {t('Print Acknowledgment Slip', 'पावती रसीद प्रिंट करें')}
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedComplaint(null)
                setTitle('')
                setDescription('')
                setLocality('')
                setLandmark('')
                setGpsSet(false)
              }}
              className="flex-1 py-3 px-4 bg-saffron hover:bg-saffron-dark text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm"
            >
              <FileEdit className="w-4 h-4" />
              {t('File Another Grievance', 'अन्य शिकायत दर्ज करें')}
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        {/* Banner */}
        <div className="bg-gradient-to-r from-saffron/10 via-white to-india-green/10 border border-saffron/20 rounded-2xl p-6 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron text-white text-xs font-semibold mb-2">
              <FileEdit className="w-3.5 h-3.5" />
              {t('Public Grievance Redressal Form', 'लोक शिकायत निवारण प्रपत्र')}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              {t('Register Gram Panchayat Complaint', 'ग्राम पंचायत शिकायत पंजीकरण')}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {t(
                'Guaranteed redressal under Citizen Charter with auto-assigned official SLA.',
                'नागरिक अधिकार पत्र के तहत निश्चित समयसीमा में समाधान की गारंटी।'
              )}
            </p>
          </div>

          {/* Voice Input Assist Button */}
          <button
            type="button"
            onClick={handleVoiceInput}
            disabled={isVoiceActive}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm shadow-md transition-all ${
              isVoiceActive
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-chakra-blue text-white hover:bg-navy'
            }`}
          >
            <Mic className={`w-5 h-5 ${isVoiceActive ? 'animate-bounce' : ''}`} />
            <span>
              {isVoiceActive
                ? t('Listening Rural Dialect...', 'आवाज सुन रहे हैं...')
                : t('Voice Input Assist ("बोलकर दर्ज करें")', 'बोलकर शिकायत दर्ज करें')}
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Select */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <label className="block text-base font-bold text-gray-900 mb-1">
              1. {t('Select Grievance Category', 'शिकायत की श्रेणी चुनें')} <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-gray-500 mb-4">
              {t('Each category has dedicated field officers and SLA timelines.', 'प्रत्येक श्रेणी हेतु अधिकारी और समय-सीमा निर्धारित है।')}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {CATEGORIES.map(cat => {
                const isSelected = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'border-saffron bg-saffron/10 ring-2 ring-saffron/30 shadow-sm'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold text-gray-900 block leading-tight">
                        {t(cat.name, cat.nameHi)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-saffron-dark bg-white px-2 py-0.5 rounded border border-saffron/20">
                        {cat.slaHours}h SLA
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Location & Habitation */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <label className="block text-base font-bold text-gray-900 mb-1">
              2. {t('Ward & Habitation Mapping', 'वार्ड एवं मोहल्ला का विवरण')} <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-gray-500 mb-4">
              {t('Accurate location helps field workers inspect the spot without delay.', 'सटीक स्थान से कर्मचारी बिना देरी के मौके पर पहुँच सकेंगे।')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {t('Ward Selection', 'वार्ड चयन')}
                </label>
                <select
                  value={ward}
                  onChange={e => setWard(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none bg-white"
                >
                  {WARDS.map(w => (
                    <option key={w.id} value={w.id}>
                      Ward {w.id} — {t(w.name, w.nameHi)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {t('Locality / Mohalla / Tola', 'मुहल्ला / टोला')}
                </label>
                <input
                  type="text"
                  value={locality}
                  onChange={e => setLocality(e.target.value)}
                  placeholder={t('e.g., Near Primary School, Patel Chowk', 'उदा. प्राथमिक विद्यालय के पास, पटेल चौक')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {t('Prominent Landmark', 'प्रमुख पहचान / लैंडमार्क')}
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={e => setLandmark(e.target.value)}
                  placeholder={t('e.g., Opposite Banyan Tree, Pole #24', 'उदा. बरगद के पेड़ के सामने, खंभा #24')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none"
                />
              </div>
            </div>

            {/* GPS Simulation */}
            <div className="mt-4 p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 shrink-0">
                  <MapPinned className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-800">
                    {t('Geo-Tagging (Simulated GPS)', 'जियो-टैगिंग (सैटेलाइट लोकेशन)')}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {gpsSet
                      ? `${gpsCoords.lat}° N, ${gpsCoords.lng}° E (${t('Captured with 4m accuracy', '4 मी. शुद्धता के साथ दर्ज')})`
                      : t('Tag real-time coordinates of the issue spot', 'समस्या स्थल के वास्तविक निर्देशांक जोड़ें')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGpsCapture}
                disabled={gpsCapturing}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  gpsSet
                    ? 'bg-india-green text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 shadow-sm'
                }`}
              >
                {gpsCapturing
                  ? t('Locking Satellites...', 'सैटेलाइट खोज रहे हैं...')
                  : gpsSet
                    ? t('GPS Locked ✓', 'स्थान सुरक्षित ✓')
                    : t('Capture GPS Coordinates', 'GPS निर्देशांक कैप्चर करें')}
              </button>
            </div>
          </div>

          {/* Complaint Details */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <label className="text-base font-bold text-gray-900">
                3. {t('Grievance Title & Detailed Description', 'शिकायत का शीर्षक एवं पूरा विवरण')} <span className="text-red-500">*</span>
              </label>
              {isVoiceActive && (
                <span className="text-xs font-bold text-red-600 flex items-center gap-1 animate-pulse">
                  <Volume2 className="w-4 h-4" />
                  {t('Transcribing speech...', 'आवाज को टेक्स्ट में बदल रहे हैं...')}
                </span>
              )}
            </div>

            <div className="space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder={t('Short title e.g. Community tap leaking dirty water', 'संक्षिप्त शीर्षक (उदा. सामुदायिक नल से गंदा पानी आ रहा है)')}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-medium focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none"
              />

              <textarea
                required
                rows={4}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder={t('Provide full context, affected households, timeline of issue...', 'विस्तार से बताएं: कितने परिवार प्रभावित हैं, समस्या कब से है, पहले किसको बताया...')}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none"
              />
            </div>
          </div>

          {/* Photo Proof */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <label className="block text-base font-bold text-gray-900 mb-1">
              4. {t('Photo Evidence / Attachments', 'फोटो साक्ष्य / प्रमाण')}
            </label>
            <p className="text-xs text-gray-500 mb-4">
              {t('Select quick site simulation presets or upload device photo.', 'त्वरित प्रीसेट चुनें या फोन से फोटो अपलोड करें।')}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {photoPresets.map(preset => {
                const isSelected = photo === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPhoto(preset.id)}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'border-india-green bg-india-green/5 ring-2 ring-india-green/30'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-3xl block mb-1">{preset.emoji}</span>
                    <span className="text-xs font-bold text-gray-800 block">
                      {t(preset.label, preset.labelHi)}
                    </span>
                    {isSelected && (
                      <span className="text-[10px] text-india-green font-bold block mt-1">✓ {t('Selected', 'चयनित')}</span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:bg-gray-50 cursor-pointer">
              <Camera className="w-6 h-6 text-gray-400 mx-auto mb-1" />
              <p className="text-xs font-semibold text-gray-600">
                {t('Click to attach mobile camera photo', 'मोबाइल कैमरे से नई फोटो खींचें / अपलोड करें')}
              </p>
            </div>
          </div>

          {/* Citizen Identity & Anonymity */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <label className="text-base font-bold text-gray-900">
                  5. {t('Citizen Identity & Verification', 'नागरिक पहचान एवं सत्यापन')} <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-gray-500">
                  {t('Official SMS updates will be dispatched to this mobile.', 'कार्रवाई की पल-पल की जानकारी इस मोबाइल नंबर पर भेजी जाएगी।')}
                </p>
              </div>

              {/* Anonymity Toggle */}
              <button
                type="button"
                onClick={() => setIsAnonymous(!isAnonymous)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  isAnonymous
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {isAnonymous ? <EyeOff className="w-4 h-4 text-amber-700" /> : <Eye className="w-4 h-4 text-gray-500" />}
                <span>
                  {isAnonymous
                    ? t('Anonymity: Enabled (Identity Protected)', 'गुमनाम मोड: चालू (नाम गुप्त रहेगा)')
                    : t('Public Identity (Visible on Jan Sunwai)', 'सार्वजनिक पहचान (जनसुनवाई पर दिखेगी)')}
                </span>
              </button>
            </div>

            {isAnonymous && (
              <div className="mb-4 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  {t(
                    'Sensitive grievance protection enabled. Your name will appear as "Anonymous Citizen" on the Jan Sunwai public wall, but the Panchayat Sachiv will receive your contact for ground verification.',
                    'संवेदनशील शिकायत सुरक्षा सक्रिय। आपका नाम जनसुनवाई की सार्वजनिक दीवार पर "गुमनाम नागरिक" प्रदर्शित होगा, किन्तु सचिव के पास सत्यापन हेतु नंबर सुरक्षित रहेगा।'
                  )}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {t('Full Name of Complainant', 'शिकायतकर्ता का पूरा नाम')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={citizenName}
                  onChange={e => setCitizenName(e.target.value)}
                  placeholder={t('Enter your full name', 'अपना पूरा नाम दर्ज करें')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1 block">
                  {t('10-Digit Mobile Number (For SMS updates)', '10-अंकीय मोबाइल नंबर (SMS हेतु)')} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-mono">+91</span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={citizenPhone}
                    onChange={e => setCitizenPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit CTA */}
          <div className="text-center pt-2">
            <button
              type="submit"
              disabled={!title || !description || !citizenName || citizenPhone.length !== 10}
              className="w-full sm:w-auto min-w-[320px] px-8 py-4 bg-gradient-to-r from-saffron to-saffron-dark text-white font-extrabold text-base rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 mx-auto"
            >
              <Send className="w-5 h-5" />
              <span>{t('Submit Grievance to Gram Panchayat', 'ग्राम पंचायत को शिकायत प्रेषित करें')}</span>
            </button>
            <p className="text-xs text-gray-400 mt-2">
              {t('Official Token will be allocated instantly with SMS confirmation', 'तत्काल आधिकारिक टोकन व पावती रसीद प्राप्त होगी')}
            </p>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
