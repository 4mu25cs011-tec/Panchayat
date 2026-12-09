import { Outlet, Link, useLocation } from 'react-router-dom'
import { useLang } from '../contexts/LanguageContext'
import { useAuth } from '../contexts/AuthContext'
import { motion, AnimatePresence } from 'motion/react'
import {
  Home, FileEdit, Search, Users, BarChart3, ShieldCheck,
  Languages, LogOut, LogIn, Menu, X, Landmark
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { path: '/', icon: Home, label: 'Home', labelHi: 'होम' },
  { path: '/file', icon: FileEdit, label: 'File Complaint', labelHi: 'शिकायत दर्ज करें' },
  { path: '/track', icon: Search, label: 'Track', labelHi: 'ट्रैक करें' },
  { path: '/jansunwai', icon: Users, label: 'Jan Sunwai', labelHi: 'जन सुनवाई' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics', labelHi: 'विश्लेषण' },
]

export default function Layout() {
  const { t, toggleLang, lang } = useLang()
  const { user, logout } = useAuth()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-saffron via-white to-india-green h-1.5" />

      {/* Header */}
      <header className="bg-white shadow-md border-b border-gray-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-saffron to-india-green rounded-full flex items-center justify-center">
                <Landmark className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold text-gray-900 leading-tight">
                  {t('e-Gram Samadhan', 'ई-ग्राम समाधान')}
                </h1>
                <p className="text-xs text-gray-500 leading-tight">
                  {t('Rampur Gram Panchayat', 'रामपुर ग्राम पंचायत')}
                </p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(item => {
                const Icon = item.icon
                const active = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-saffron/10 text-saffron-dark'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t(item.label, item.labelHi)}
                  </Link>
                )
              })}
              {user?.type === 'official' && (
                <Link
                  to="/admin"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === '/admin'
                      ? 'bg-red-50 text-red-700'
                      : 'text-red-600 hover:bg-red-50'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {t('Admin', 'प्रशासन')}
                </Link>
              )}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleLang}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm font-medium transition-colors"
                title="Toggle Language"
              >
                <Languages className="w-4 h-4" />
                {lang === 'en' ? 'हिं' : 'EN'}
              </button>

              {user ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-india-green/10 rounded-lg">
                    <div className="w-6 h-6 bg-india-green rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">
                        {user.name.charAt(0)}
                      </span>
                    </div>
                    <div className="text-xs">
                      <p className="font-semibold text-gray-800">{user.name}</p>
                      <p className="text-gray-500">
                        {user.type === 'official' ? user.roleName : t('Citizen', 'नागरिक')}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={logout}
                    className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                    title={t('Logout', 'लॉगआउट')}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-saffron text-white text-sm font-medium hover:bg-saffron-dark transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  {t('Login', 'लॉगिन')}
                </Link>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-gray-100 overflow-hidden"
            >
              <div className="px-4 py-2 space-y-1">
                {navItems.map(item => {
                  const Icon = item.icon
                  const active = location.pathname === item.path
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
                        active ? 'bg-saffron/10 text-saffron-dark' : 'text-gray-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {t(item.label, item.labelHi)}
                    </Link>
                  )
                })}
                {user?.type === 'official' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {t('Admin Desk', 'प्रशासनिक डेस्क')}
                  </Link>
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 no-print">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Landmark className="w-4 h-4 text-saffron" />
            <span className="font-semibold text-gray-800">
              {t('e-Gram Samadhan', 'ई-ग्राम समाधान')}
            </span>
          </div>
          <p className="text-xs text-gray-500">
            {t(
              'Rampur Gram Panchayat, Vikas Nagar Block, Sitapur, Uttar Pradesh | LGD-248190',
              'रामपुर ग्राम पंचायत, विकास नगर ब्लॉक, सीतापुर, उत्तर प्रदेश | LGD-248190'
            )}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {t('Digital India Initiative — Panchayati Raj', 'डिजिटल इंडिया पहल — पंचायती राज')}
          </p>
        </div>
      </footer>

      <div className="bg-gradient-to-r from-india-green via-white to-saffron h-1" />
    </div>
  )
}
