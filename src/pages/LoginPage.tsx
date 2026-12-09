import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { useLang } from '../contexts/LanguageContext'
import { useAuth } from '../contexts/AuthContext'
import { OFFICIALS, WARDS, UserRole } from '../data/constants'
import {
  Phone, User, MapPin, Shield, ArrowRight, ArrowLeft,
  KeyRound, RotateCcw, Sparkles, Languages, Landmark,
  CheckCircle2, MessageSquare
} from 'lucide-react'

type LoginMode = 'citizen' | 'official'
type LoginStep = 'details' | 'otp'

const officialRoles: { role: UserRole; label: string; labelHi: string }[] = [
  { role: 'sachiv', label: 'Panchayat Sachiv', labelHi: 'पंचायत सचिव' },
  { role: 'pradhan', label: 'Gram Pradhan', labelHi: 'ग्राम प्रधान' },
  { role: 'jalmitra', label: 'Jal Mitra', labelHi: 'जल मित्र' },
  { role: 'lineman', label: 'Village Electrician & Lineman', labelHi: 'ग्राम विद्युत मिस्त्री / लाइनमैन' },
  { role: 'swachhatagrahi', label: 'Swachhata Grahi', labelHi: 'स्वच्छता ग्राही' },
  { role: 'grs', label: 'Gram Rojgar Sahayak (GRS)', labelHi: 'ग्राम रोजगार सहायक' },
]

export default function LoginPage() {
  const { t, toggleLang, lang } = useLang()
  const { login } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState<LoginMode>('citizen')
  const [step, setStep] = useState<LoginStep>('details')

  // Citizen fields
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [ward, setWard] = useState(1)

  // Official fields
  const [selectedRole, setSelectedRole] = useState<UserRole>('sachiv')

  // OTP fields
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [generatedOtp, setGeneratedOtp] = useState('')
  const [resendTimer, setResendTimer] = useState(0)
  const [otpError, setOtpError] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [verified, setVerified] = useState(false)
  const otpRefs = useRef<(HTMLInputElement | null)[]>([])

  const displayPhone = phone ? `+91 ${phone.slice(0,5)} ${phone.slice(5)}` : ''

  const generateOtp = useCallback(() => {
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    setGeneratedOtp(code)
    setOtp(['', '', '', '', '', ''])
    setOtpError('')
    setResendTimer(30)
    const msg = `📩 SMS (${displayPhone}): e-Gram Samadhan login OTP is ${code}`
    setToastMessage(msg)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 6000)
  }, [displayPhone])

  // Countdown timer
  useEffect(() => {
    if (resendTimer <= 0) return
    const interval = setInterval(() => setResendTimer(t => t - 1), 1000)
    return () => clearInterval(interval)
  }, [resendTimer])

  const handleSendOtp = () => {
    if (mode === 'citizen' && (!phone || phone.length !== 10 || !name.trim())) return
    if (mode === 'official' && (!phone || phone.length !== 10)) return
    generateOtp()
    setStep('otp')
    setTimeout(() => otpRefs.current[0]?.focus(), 100)
  }

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    setOtpError('')
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newOtp = [...otp]
    for (let i = 0; i < pasteData.length; i++) {
      newOtp[i] = pasteData[i]
    }
    setOtp(newOtp)
    const focusIdx = Math.min(pasteData.length, 5)
    otpRefs.current[focusIdx]?.focus()
  }

  const handleAutoFill = () => {
    const digits = generatedOtp.split('')
    setOtp(digits)
    setOtpError('')
  }

  const handleVerify = () => {
    const entered = otp.join('')
    if (entered !== generatedOtp) {
      setOtpError(t('Invalid OTP. Please try again.', 'गलत OTP। कृपया पुनः प्रयास करें।'))
      return
    }
    setVerified(true)
    setTimeout(() => {
      if (mode === 'citizen') {
        login({ type: 'citizen', name, phone, ward })
      } else {
        const roleInfo = officialRoles.find(r => r.role === selectedRole)!
        const official = OFFICIALS.find(o => o.role.toLowerCase().includes(selectedRole === 'sachiv' ? 'sachiv' : selectedRole === 'pradhan' ? 'pradhan' : selectedRole === 'jalmitra' ? 'jal' : selectedRole === 'lineman' ? 'electrician' : selectedRole === 'swachhatagrahi' ? 'swachhata' : 'rojgar'))
        login({
          type: 'official',
          name: official?.name || roleInfo.label,
          phone,
          role: selectedRole,
          roleName: t(roleInfo.label, roleInfo.labelHi),
        })
      }
      navigate('/')
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gov-cream via-white to-saffron/5 flex flex-col">
      <div className="bg-gradient-to-r from-saffron via-white to-india-green h-1.5" />

      {/* Top bar */}
      <div className="flex justify-between items-center px-4 py-3">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 text-sm">
          <ArrowLeft className="w-4 h-4" />
          {t('Back to Home', 'होम पर वापस')}
        </button>
        <button onClick={toggleLang} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm font-medium">
          <Languages className="w-4 h-4" />
          {lang === 'en' ? 'हिं' : 'EN'}
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          {/* Header Card */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-saffron to-india-green rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Landmark className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{t('e-Gram Samadhan', 'ई-ग्राम समाधान')}</h1>
            <p className="text-sm text-gray-500 mt-1">{t('Digital Complaint Portal — Rampur Gram Panchayat', 'डिजिटल शिकायत पोर्टल — रामपुर ग्राम पंचायत')}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Mode Toggle */}
            {step === 'details' && (
              <div className="flex border-b border-gray-100">
                <button
                  onClick={() => setMode('citizen')}
                  className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                    mode === 'citizen' ? 'bg-saffron/10 text-saffron-dark border-b-2 border-saffron' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <User className="w-4 h-4" />
                  {t('Citizen Login', 'नागरिक लॉगिन')}
                </button>
                <button
                  onClick={() => setMode('official')}
                  className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                    mode === 'official' ? 'bg-india-green/10 text-india-green-dark border-b-2 border-india-green' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  {t('Official Login', 'अधिकारी लॉगिन')}
                </button>
              </div>
            )}

            <div className="p-6">
              <AnimatePresence mode="wait">
                {step === 'details' ? (
                  <motion.div key="details" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                    {mode === 'citizen' ? (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t('Full Name', 'पूरा नाम')} *
                          </label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="text" value={name} onChange={e => setName(e.target.value)}
                              placeholder={t('Enter your full name', 'अपना पूरा नाम दर्ज करें')}
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none text-sm"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t('Mobile Number', 'मोबाइल नम्बर')} *
                          </label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <span className="absolute left-9 top-1/2 -translate-y-1/2 text-sm text-gray-500">+91</span>
                            <input
                              type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                              placeholder="9876543210"
                              className="w-full pl-[4.5rem] pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none text-sm"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t('Residential Ward', 'आवासीय वार्ड')}
                          </label>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <select
                              value={ward} onChange={e => setWard(Number(e.target.value))}
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-saffron focus:ring-2 focus:ring-saffron/20 outline-none text-sm appearance-none bg-white"
                            >
                              {WARDS.map(w => (
                                <option key={w.id} value={w.id}>
                                  Ward {w.id} — {t(w.name, w.nameHi)}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t('Select Role', 'भूमिका चुनें')} *
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {officialRoles.map(r => (
                              <button
                                key={r.role}
                                onClick={() => setSelectedRole(r.role)}
                                className={`p-2.5 rounded-xl border text-xs font-medium text-left transition-all ${
                                  selectedRole === r.role
                                    ? 'border-india-green bg-india-green/5 text-india-green-dark ring-1 ring-india-green/30'
                                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                                }`}
                              >
                                {t(r.label, r.labelHi)}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t('Registered Mobile', 'पंजीकृत मोबाइल')} *
                          </label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <span className="absolute left-9 top-1/2 -translate-y-1/2 text-sm text-gray-500">+91</span>
                            <input
                              type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                              placeholder="9876543210"
                              className="w-full pl-[4.5rem] pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-india-green focus:ring-2 focus:ring-india-green/20 outline-none text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <button
                      onClick={handleSendOtp}
                      disabled={phone.length !== 10 || (mode === 'citizen' && !name.trim())}
                      className={`w-full mt-6 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                        mode === 'citizen'
                          ? 'bg-saffron text-white hover:bg-saffron-dark'
                          : 'bg-india-green text-white hover:bg-india-green-dark'
                      }`}
                    >
                      <KeyRound className="w-4 h-4" />
                      {t('Send OTP', 'OTP भेजें')}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    {verified ? (
                      <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center py-8">
                        <CheckCircle2 className="w-16 h-16 text-india-green mx-auto mb-3" />
                        <h3 className="text-lg font-bold text-gray-900">{t('Login Successful!', 'लॉगिन सफल!')}</h3>
                        <p className="text-sm text-gray-500 mt-1">{t('Redirecting...', 'रीडायरेक्ट हो रहा है...')}</p>
                      </motion.div>
                    ) : (
                      <>
                        <button onClick={() => { setStep('details'); setOtp(['','','','','','']); setOtpError('') }} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
                          <ArrowLeft className="w-3.5 h-3.5" />
                          {t('Back', 'वापस')}
                        </button>

                        <div className="text-center mb-5">
                          <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-2">
                            <MessageSquare className="w-6 h-6 text-blue-600" />
                          </div>
                          <p className="text-sm text-gray-600">
                            {t('Enter the 6-digit OTP sent to', '6-अंकीय OTP दर्ज करें, भेजा गया')}
                          </p>
                          <p className="font-semibold text-gray-900">{displayPhone}</p>
                        </div>

                        {/* OTP Input Boxes */}
                        <div className="flex justify-center gap-2 mb-4" onPaste={handleOtpPaste}>
                          {otp.map((digit, idx) => (
                            <input
                              key={idx}
                              ref={el => { otpRefs.current[idx] = el }}
                              type="text"
                              inputMode="numeric"
                              maxLength={1}
                              value={digit}
                              onChange={e => handleOtpChange(idx, e.target.value)}
                              onKeyDown={e => handleOtpKeyDown(idx, e)}
                              className={`w-11 h-13 text-center text-xl font-bold rounded-xl border-2 outline-none transition-all ${
                                otpError
                                  ? 'border-red-300 bg-red-50'
                                  : digit
                                    ? 'border-india-green bg-india-green/5'
                                    : 'border-gray-200 focus:border-saffron focus:ring-2 focus:ring-saffron/20'
                              }`}
                            />
                          ))}
                        </div>

                        {otpError && (
                          <p className="text-sm text-red-500 text-center mb-3">{otpError}</p>
                        )}

                        {/* Auto-fill button */}
                        <button
                          onClick={handleAutoFill}
                          className="w-full mb-3 py-2 rounded-lg border border-dashed border-blue-300 bg-blue-50 text-blue-600 text-sm font-medium flex items-center justify-center gap-2 hover:bg-blue-100 transition-colors"
                        >
                          <Sparkles className="w-4 h-4" />
                          {t('Auto-fill OTP (for testing)', 'OTP ऑटो-फ़िल करें (परीक्षण हेतु)')}
                        </button>

                        {/* Verify button */}
                        <button
                          onClick={handleVerify}
                          disabled={otp.some(d => !d)}
                          className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                            mode === 'citizen'
                              ? 'bg-saffron text-white hover:bg-saffron-dark'
                              : 'bg-india-green text-white hover:bg-india-green-dark'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {t('Verify & Login', 'सत्यापित करें और लॉगिन करें')}
                        </button>

                        {/* Resend */}
                        <div className="text-center mt-4">
                          {resendTimer > 0 ? (
                            <p className="text-sm text-gray-400">
                              {t(`Resend OTP in ${resendTimer}s`, `OTP पुनः भेजें ${resendTimer} सेकंड में`)}
                            </p>
                          ) : (
                            <button onClick={generateOtp} className="text-sm text-saffron font-medium flex items-center gap-1 mx-auto hover:underline">
                              <RotateCcw className="w-3.5 h-3.5" />
                              {t('Resend OTP', 'OTP पुनः भेजें')}
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>

      {/* OTP Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 max-w-md w-[90%] bg-gray-900 text-white rounded-xl px-4 py-3 shadow-2xl z-50"
          >
            <p className="text-sm font-mono">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
