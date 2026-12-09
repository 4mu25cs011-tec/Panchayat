import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { useLang } from '../contexts/LanguageContext'
import { useAuth } from '../contexts/AuthContext'
import { useComplaints } from '../contexts/ComplaintContext'
import { PANCHAYAT_INFO, OFFICIALS, WARDS } from '../data/constants'
import {
  FileEdit, Search, Users, BarChart3, ShieldCheck,
  Droplets, Zap, Trash2, Construction, Home, ShoppingBag,
  HeartPulse, GraduationCap, MapPin, FileText, Phone,
  Clock, CheckCircle2, AlertTriangle, TrendingUp, Landmark
} from 'lucide-react'

const categoryIcons: Record<string, any> = {
  Droplets, Zap, Trash2, Construction, Home, ShoppingBag,
  HeartPulse, GraduationCap, MapPin, FileText,
}

const quickLinks = [
  { path: '/file', icon: FileEdit, label: 'File Complaint', labelHi: 'शिकायत दर्ज करें', desc: 'Register a new grievance', descHi: 'नई शिकायत दर्ज करें', color: 'bg-saffron' },
  { path: '/track', icon: Search, label: 'Track Complaint', labelHi: 'शिकायत ट्रैक करें', desc: 'Check status by token/mobile', descHi: 'टोकन/मोबाइल से स्थिति जांचें', color: 'bg-blue-600' },
  { path: '/jansunwai', icon: Users, label: 'Jan Sunwai Wall', labelHi: 'जन सुनवाई दीवार', desc: 'Public transparency board', descHi: 'सार्वजनिक पारदर्शिता बोर्ड', color: 'bg-purple-600' },
  { path: '/analytics', icon: BarChart3, label: 'Ward Analytics', labelHi: 'वार्ड विश्लेषण', desc: 'SLA & performance data', descHi: 'SLA एवं प्रदर्शन डेटा', color: 'bg-india-green' },
]

export default function HomePage() {
  const { t } = useLang()
  const { user } = useAuth()
  const { complaints } = useComplaints()

  const totalComplaints = complaints.length
  const activeComplaints = complaints.filter(c => c.status === 'active').length
  const resolvedComplaints = complaints.filter(c => c.status === 'resolved').length
  const escalatedComplaints = complaints.filter(c => c.status === 'escalated').length
  const resolutionRate = totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron/10 text-saffron-dark text-xs font-semibold mb-4">
          <Landmark className="w-3.5 h-3.5" />
          {PANCHAYAT_INFO.lgdCode}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">
          {t('e-Gram Samadhan', 'ई-ग्राम समाधान')}
        </h1>
        <p className="text-lg text-gray-600 mb-1">
          {t('Digital Complaint Portal for Gram Panchayat', 'ग्राम पंचायत हेतु डिजिटल शिकायत पोर्टल')}
        </p>
        <p className="text-sm text-gray-400">
          {t(
            `${PANCHAYAT_INFO.name}, ${PANCHAYAT_INFO.block}, ${PANCHAYAT_INFO.district}, ${PANCHAYAT_INFO.state}`,
            `${PANCHAYAT_INFO.nameHi}, ${PANCHAYAT_INFO.blockHi}, ${PANCHAYAT_INFO.districtHi}, ${PANCHAYAT_INFO.stateHi}`
          )}
        </p>

        {user && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-india-green/10 border border-india-green/20"
          >
            <CheckCircle2 className="w-4 h-4 text-india-green" />
            <span className="text-sm font-medium text-india-green-dark">
              {t(`Welcome, ${user.name}`, `स्वागत है, ${user.name}`)}
            </span>
          </motion.div>
        )}
      </motion.section>

      {/* Stats */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10"
      >
        {[
          { label: t('Total Complaints', 'कुल शिकायतें'), value: totalComplaints, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: t('Active', 'सक्रिय'), value: activeComplaints, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: t('Resolved', 'निस्तारित'), value: resolvedComplaints, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
          { label: t('Resolution Rate', 'निस्तारण दर'), value: `${resolutionRate}%`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className={`w-9 h-9 ${stat.bg} rounded-lg flex items-center justify-center mb-2`}>
                <Icon className={`w-4.5 h-4.5 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold text-gray-900 tabular-nums">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          )
        })}
      </motion.section>

      {/* Quick Links */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
      >
        {quickLinks.map((link, i) => {
          const Icon = link.icon
          return (
            <Link
              key={link.path}
              to={link.path}
              className="group bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:border-gray-200 transition-all"
            >
              <div className={`w-10 h-10 ${link.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{t(link.label, link.labelHi)}</h3>
              <p className="text-xs text-gray-500">{t(link.desc, link.descHi)}</p>
            </Link>
          )
        })}
      </motion.section>

      {/* Key Officials */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-10"
      >
        <h2 className="text-lg font-bold text-gray-900 mb-4">
          {t('Key Officials', 'प्रमुख अधिकारी')}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {OFFICIALS.map((official, i) => (
            <div key={i} className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
              <div className="w-10 h-10 bg-gradient-to-br from-saffron/20 to-india-green/20 rounded-full flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-gray-700">{official.name.charAt(0)}</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{t(official.name, official.nameHi)}</p>
                <p className="text-xs text-gray-500 truncate">{t(official.role, official.roleHi)}</p>
                <p className="text-xs text-saffron font-medium flex items-center gap-1 mt-0.5">
                  <Phone className="w-3 h-3" />{official.phone}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Escalated/Alert Section */}
      {escalatedComplaints > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-red-50 border border-red-200 rounded-xl p-4 mb-10"
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <h3 className="font-semibold text-red-800">{t('Escalated Matters', 'उच्चस्तरीय मामले')}</h3>
          </div>
          <p className="text-sm text-red-700">
            {t(
              `${escalatedComplaints} complaint(s) escalated to Block Development Officer (BDO)`,
              `${escalatedComplaints} शिकायत(एँ) खण्ड विकास अधिकारी (BDO) को भेजी गई हैं`
            )}
          </p>
        </motion.section>
      )}
    </div>
  )
}
