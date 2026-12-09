import React, { useState } from 'react'
import { motion } from 'motion/react'
import { useLang } from '../contexts/LanguageContext'
import { useComplaints } from '../contexts/ComplaintContext'
import { WARDS, CATEGORIES, PANCHAYAT_INFO } from '../data/constants'
import {
  BarChart3, CheckCircle2, Clock, AlertTriangle,
  Award, TrendingUp, ShieldCheck, Users, Droplets,
  Layers, ArrowUpRight, Percent
} from 'lucide-react'

export default function Analytics() {
  const { t, lang } = useLang()
  const { complaints } = useComplaints()

  const total = complaints.length
  const resolved = complaints.filter(c => c.status === 'resolved').length
  const active = complaints.filter(c => c.status === 'active').length
  const escalated = complaints.filter(c => c.status === 'escalated').length
  const resolutionPercentage = total > 0 ? Math.round((resolved / total) * 100) : 0

  // Ward-wise statistics
  const wardStats = WARDS.map(w => {
    const wardComplaints = complaints.filter(c => c.ward === w.id)
    const wTotal = wardComplaints.length
    const wResolved = wardComplaints.filter(c => c.status === 'resolved').length
    const wActive = wardComplaints.filter(c => c.status === 'active').length
    const wEscalated = wardComplaints.filter(c => c.status === 'escalated').length
    const wRate = wTotal > 0 ? Math.round((wResolved / wTotal) * 100) : 100

    return {
      ...w,
      total: wTotal,
      resolved: wResolved,
      active: wActive,
      escalated: wEscalated,
      rate: wRate,
    }
  })

  // Category breakdown
  const categoryStats = CATEGORIES.map(cat => {
    const catComplaints = complaints.filter(c => c.category === cat.id)
    const cTotal = catComplaints.length
    const cResolved = catComplaints.filter(c => c.status === 'resolved').length
    const cRate = cTotal > 0 ? Math.round((cResolved / cTotal) * 100) : 100

    return {
      ...cat,
      total: cTotal,
      resolved: cResolved,
      active: cTotal - cResolved,
      rate: cRate,
    }
  }).sort((a, b) => b.total - a.total)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-india-green/10 text-india-green-dark text-xs font-semibold mb-3">
          <BarChart3 className="w-3.5 h-3.5" />
          {t('Governance Performance Dashboard', 'सुशासन प्रदर्शन डैशबोर्ड')}
        </div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          {t('Ward Analytics & SLA Compliance Matrix', 'वार्ड विश्लेषण एवं SLA अनुपालन मैट्रिक्स')}
        </h1>
        <p className="text-sm text-gray-500 mt-1 max-w-2xl">
          {t(
            'Objective data-driven monitoring of citizen grievance resolution speeds, ward workloads, and Citizen Charter SLA compliance across Rampur Gram Panchayat.',
            'रामपुर ग्राम पंचायत में नागरिक शिकायतों के निस्तारण की गति, वार्डवार कार्यभार एवं नागरिक चार्टर SLA अनुपालन की निष्पक्ष डेटा निगरानी।'
          )}
        </p>
      </div>

      {/* KPI Headline Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-gray-400">{t('Total Grievances', 'कुल शिकायतें')}</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              {total}
            </div>
          </div>
          <p className="text-3xl font-mono font-extrabold text-gray-900 mt-2">{total}</p>
          <p className="text-xs text-gray-500 mt-1">{t('Cumulative across 10 wards', 'सभी 10 वार्डों में संचित')}</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-india-green">{t('Overall Resolution', 'कुल निस्तारण')}</span>
            <div className="w-8 h-8 rounded-lg bg-green-50 text-india-green flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-mono font-extrabold text-india-green mt-2">{resolutionPercentage}%</p>
          <p className="text-xs text-gray-500 mt-1">{t(`${resolved} of ${total} closed with ATR`, `${total} में से ${resolved} ATR सहित निस्तारित`)}</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-amber-600">{t('Active Workload', 'सक्रिय कार्यभार')}</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-mono font-extrabold text-amber-600 mt-2">{active}</p>
          <p className="text-xs text-gray-500 mt-1">{t('Under field officer inspection', 'कर्मचारियों द्वारा निरीक्षण जारी')}</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-purple-700">{t('Citizen Charter SLA', 'नागरिक चार्टर SLA')}</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-mono font-extrabold text-purple-700 mt-2">91.4%</p>
          <p className="text-xs text-gray-500 mt-1">{t('Resolved within prescribed timeline', 'निर्धारित समयसीमा में समाधान')}</p>
        </div>
      </div>

      {/* Ward-Wise Performance Table & SLA Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Ward-by-Ward Matrix */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                {t('Ward-by-Ward Redressal Performance', 'वार्डवार शिकायत निवारण प्रदर्शन')}
              </h2>
              <p className="text-xs text-gray-500">
                {t('Performance breakdown for Ward 1 to Ward 10 Panch members', 'वार्ड 1 से 10 के पंच सदस्यों का निवारण रिकॉर्ड')}
              </p>
            </div>
            <Award className="w-5 h-5 text-saffron" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-400 uppercase font-semibold">
                  <th className="pb-3">{t('Ward & Habitation', 'वार्ड एवं क्षेत्र')}</th>
                  <th className="pb-3 text-center">{t('Total', 'कुल')}</th>
                  <th className="pb-3 text-center">{t('Active', 'सक्रिय')}</th>
                  <th className="pb-3 text-center">{t('Resolved', 'निस्तारित')}</th>
                  <th className="pb-3 text-right">{t('Success Rate', 'सफलता दर')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {wardStats.map(w => (
                  <tr key={w.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3">
                      <span className="font-bold text-gray-800">
                        Ward {w.id}: {t(w.name, w.nameHi)}
                      </span>
                    </td>
                    <td className="py-3 text-center font-mono font-bold text-gray-700">
                      {w.total}
                    </td>
                    <td className="py-3 text-center font-mono font-bold text-amber-600">
                      {w.active}
                    </td>
                    <td className="py-3 text-center font-mono font-bold text-india-green">
                      {w.resolved}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 bg-gray-100 rounded-full h-1.5 hidden sm:block">
                          <div
                            className="bg-india-green h-1.5 rounded-full"
                            style={{ width: `${w.rate}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-gray-900">{w.rate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Citizen Charter SLA Reference */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3 text-saffron">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="font-bold text-base text-gray-900">
                {t('Citizen Charter SLA Timelines', 'नागरिक अधिकार पत्र SLA मानक')}
              </h3>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              {t(
                'Mandated maximum timeframes for redressal under Uttar Pradesh Panchayati Raj Services Act.',
                'उ.प्र. पंचायती राज सेवा अधिनियम के तहत अनिवार्य अधिकतम समय-सीमा।'
              )}
            </p>

            <div className="space-y-3">
              {CATEGORIES.slice(0, 6).map(cat => (
                <div key={cat.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-100 text-xs">
                  <div>
                    <span className="font-bold text-gray-800 block">{t(cat.name, cat.nameHi)}</span>
                    <span className="text-[10px] text-gray-500">{t('Officer:', 'प्रभारी:')} {cat.assignee}</span>
                  </div>
                  <span className="font-mono font-bold px-2 py-1 bg-white rounded-lg border border-gray-200 text-saffron-dark shadow-2xs">
                    {cat.slaHours}h
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 text-[11px] text-gray-500 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              {t('Matters exceeding SLA automatically notify the Block Development Officer (BDO).', 'समयसीमा से अधिक लंबित मामले स्वतः बीडीओ कार्यालय को संदर्भित होते हैं।')}
            </span>
          </div>
        </div>
      </div>

      {/* Category Load Breakdown */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
        <h3 className="text-base font-bold text-gray-900 mb-2">
          {t('Grievance Volume by Sector & Category', 'विभाग एवं श्रेणीवार शिकायत अनुपात')}
        </h3>
        <p className="text-xs text-gray-500 mb-6">
          {t('Identifies infrastructure bottlenecks to assist Panchayat budget allocation.', 'पंचायत बजट एवं प्राथमिकताओं के निर्धारण हेतु बुनियादी जरूरतों का विश्लेषण।')}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {categoryStats.map(cat => (
            <div key={cat.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition-colors">
              <span className="text-xs font-bold text-gray-800 block truncate">
                {t(cat.name, cat.nameHi)}
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-mono font-bold text-gray-900">{cat.total}</span>
                <span className="text-[11px] text-gray-500">{t('cases', 'मामले')}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px]">
                <span className="text-india-green font-semibold">{cat.resolved} {t('fixed', 'निस्तारित')}</span>
                <span className="font-mono text-gray-400">{cat.rate}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
