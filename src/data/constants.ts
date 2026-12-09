export const PANCHAYAT_INFO = {
  name: 'Rampur Gram Panchayat',
  nameHi: 'रामपुर ग्राम पंचायत',
  block: 'Vikas Nagar Block',
  blockHi: 'विकास नगर ब्लॉक',
  district: 'Sitapur',
  districtHi: 'सीतापुर',
  state: 'Uttar Pradesh',
  stateHi: 'उत्तर प्रदेश',
  lgdCode: 'LGD-248190',
  coordinates: { lat: 27.5684, lng: 80.6821 },
}

export const OFFICIALS = [
  { role: 'Gram Pradhan / Sarpanch', roleHi: 'ग्राम प्रधान / सरपंच', name: 'Smt. Sunita Devi', nameHi: 'श्रीमती सुनीता देवी', phone: '9876543210' },
  { role: 'Panchayat Sachiv', roleHi: 'पंचायत सचिव', name: 'Shri Rameshwar Sharma', nameHi: 'श्री रामेश्वर शर्मा', phone: '9876543211' },
  { role: 'Jal Mitra', roleHi: 'जल मित्र', name: 'Maheshwar Prasad', nameHi: 'महेश्वर प्रसाद', phone: '9876543212' },
  { role: 'Village Electrician & Lineman', roleHi: 'ग्राम विद्युत मिस्त्री / लाइनमैन', name: 'Dinesh Kumar Maurya', nameHi: 'दिनेश कुमार मौर्य', phone: '9876543213' },
  { role: 'Swachhata Grahi', roleHi: 'स्वच्छता ग्राही', name: 'Ramcharan Paswan', nameHi: 'रामचरण पासवान', phone: '9876543214' },
  { role: 'Gram Rojgar Sahayak (GRS)', roleHi: 'ग्राम रोजगार सहायक', name: 'Vikram Yadav', nameHi: 'विक्रम यादव', phone: '9876543215' },
]

export const WARDS = [
  { id: 1, name: 'Ambedkar Nagar', nameHi: 'अम्बेडकर नगर' },
  { id: 2, name: 'Patel Mohalla', nameHi: 'पटेल मोहल्ला' },
  { id: 3, name: 'Main Bazaar', nameHi: 'मुख्य बाज़ार' },
  { id: 4, name: 'Harijan Basti', nameHi: 'हरिजन बस्ती' },
  { id: 5, name: 'Yadav Basti', nameHi: 'यादव बस्ती' },
  { id: 6, name: 'Nai Basti', nameHi: 'नई बस्ती' },
  { id: 7, name: 'Thakur Mohalla', nameHi: 'ठाकुर मोहल्ला' },
  { id: 8, name: 'Muslim Tola', nameHi: 'मुस्लिम टोला' },
  { id: 9, name: 'Vishwakarma Nagar', nameHi: 'विश्वकर्मा नगर' },
  { id: 10, name: 'Gramin Khetar', nameHi: 'ग्रामीण क्षेत्र' },
]

export const CATEGORIES = [
  { id: 'water', name: 'Drinking Water & Handpumps', nameHi: 'पेयजल एवं हैंडपम्प', icon: 'Droplets', slaHours: 48, assignee: 'Jal Mitra' },
  { id: 'electricity', name: 'Streetlights & Electrification', nameHi: 'स्ट्रीटलाइट एवं विद्युतीकरण', icon: 'Zap', slaHours: 72, assignee: 'Village Electrician' },
  { id: 'sanitation', name: 'Sanitation & Waste', nameHi: 'स्वच्छता एवं कचरा प्रबंधन', icon: 'Trash2', slaHours: 48, assignee: 'Swachhata Grahi' },
  { id: 'drainage', name: 'Drainage & Kharanja Roads', nameHi: 'नाली एवं खरंजा सड़कें', icon: 'Construction', slaHours: 120, assignee: 'GRS' },
  { id: 'pmawas', name: 'PM Awas Housing', nameHi: 'पीएम आवास योजना', icon: 'Home', slaHours: 168, assignee: 'GRS' },
  { id: 'ration', name: 'Fair Price Ration Shop (PDS)', nameHi: 'राशन दुकान (PDS)', icon: 'ShoppingBag', slaHours: 72, assignee: 'Sachiv' },
  { id: 'health', name: 'Public Health & Fogging', nameHi: 'जन स्वास्थ्य एवं फॉगिंग', icon: 'HeartPulse', slaHours: 48, assignee: 'Swachhata Grahi' },
  { id: 'school', name: 'School Infrastructure', nameHi: 'विद्यालय अवसंरचना', icon: 'GraduationCap', slaHours: 120, assignee: 'Sachiv' },
  { id: 'encroachment', name: 'Public Land & Waterbody Encroachment', nameHi: 'सार्वजनिक भूमि एवं जलाशय अतिक्रमण', icon: 'MapPin', slaHours: 168, assignee: 'Pradhan' },
  { id: 'certificates', name: 'Birth/Death Certificates', nameHi: 'जन्म/मृत्यु प्रमाण पत्र', icon: 'FileText', slaHours: 72, assignee: 'Sachiv' },
]

export const COMPLAINT_STAGES = [
  { id: 1, name: 'Registered', nameHi: 'दर्ज', color: 'blue' },
  { id: 2, name: 'Verified by Sachiv', nameHi: 'सत्यापित', color: 'indigo' },
  { id: 3, name: 'Field Officer Assigned', nameHi: 'अधिकारी नियुक्त', color: 'purple' },
  { id: 4, name: 'Action in Progress', nameHi: 'कार्य प्रगति पर', color: 'amber' },
  { id: 5, name: 'Resolved & ATR Filed', nameHi: 'निस्तारण', color: 'green' },
  { id: 6, name: 'Citizen Verification', nameHi: 'नागरिक सत्यापन', color: 'emerald' },
]

export type ComplaintStatus = 'active' | 'resolved' | 'escalated'
export type UserRole = 'citizen' | 'sachiv' | 'pradhan' | 'jalmitra' | 'lineman' | 'swachhatagrahi' | 'grs'

export interface Complaint {
  id: string
  token: string
  title: string
  titleHi: string
  description: string
  category: string
  ward: number
  locality: string
  landmark: string
  citizenName: string
  citizenPhone: string
  isAnonymous: boolean
  gpsCoords: { lat: number; lng: number }
  photo: string
  stage: number
  status: ComplaintStatus
  filedAt: string
  updatedAt: string
  assignedOfficer?: string
  assignedOfficerPhone?: string
  atrNotes?: string
  materialsUsed?: string
  repairPhoto?: string
  rating?: number
  escalatedTo?: string
}
