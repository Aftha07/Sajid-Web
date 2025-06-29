import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const translations = {
  en: {
    // Login page
    'VoM Accounting Platform': 'VoM Accounting Platform',
    'Sign in to your account': 'Sign in to your account',
    'Email Address': 'Email Address',
    'Password': 'Password',
    "I'm not a robot": "I'm not a robot",
    'Sign In': 'Sign In',
    'Forgot your password?': 'Forgot your password?',
    'Test Credentials': 'Test Credentials',
    
    // Dashboard
    'VoM Accounting': 'VoM Accounting',
    'Financial Management Platform': 'Financial Management Platform',
    'Overview': 'Overview',
    'Invoices': 'Invoices',
    'Expenses': 'Expenses',
    'Reports': 'Reports',
    'ZATCA Compliance': 'ZATCA Compliance',
    'Quick Actions': 'Quick Actions',
    'New Invoice': 'New Invoice',
    'Import Data': 'Import Data',
    
    // Financial Overview
    'Financial Overview': 'Financial Overview',
    'Track your business performance and key metrics': 'Track your business performance and key metrics',
    'Total Revenue': 'Total Revenue',
    'Active Invoices': 'Active Invoices',
    'Total Customers': 'Total Customers',
    'Monthly Expenses': 'Monthly Expenses',
    'Revenue Trend': 'Revenue Trend',
    'Recent Invoices': 'Recent Invoices',
    'View All Invoices': 'View All Invoices',
    
    // Invoice Management
    'Invoice Management': 'Invoice Management',
    'Create, manage and track your invoices': 'Create, manage and track your invoices',
    'Status': 'Status',
    'All Statuses': 'All Statuses',
    'Paid': 'Paid',
    'Pending': 'Pending',
    'Overdue': 'Overdue',
    'Client': 'Client',
    'Date': 'Date',
    'Amount': 'Amount',
    'Actions': 'Actions',
    'Invoice #': 'Invoice #',
    'Date Range': 'Date Range',
    'Filter': 'Filter',
    
    // ZATCA
    'Saudi Arabian tax authority compliance and e-invoicing': 'Saudi Arabian tax authority compliance and e-invoicing',
    'E-Invoice Status': 'E-Invoice Status',
    'Compliance Rate': 'Compliance Rate',
    'QR Code Generation': 'QR Code Generation',
    'QR Codes Generated': 'QR Codes Generated',
    'VAT Compliance': 'VAT Compliance',
    'Current VAT Rate': 'Current VAT Rate',
    'ZATCA Features': 'ZATCA Features',
    'Electronic Invoice Generation': 'Electronic Invoice Generation',
    'XML format compliant with ZATCA standards': 'XML format compliant with ZATCA standards',
    'QR Code Integration': 'QR Code Integration',
    'Automatic QR code generation for invoices': 'Automatic QR code generation for invoices',
    'VAT Calculation': 'VAT Calculation',
    'Automated 15% VAT calculation and reporting': 'Automated 15% VAT calculation and reporting',
    'Digital Signatures': 'Digital Signatures',
    'Cryptographic signing for invoice authenticity': 'Cryptographic signing for invoice authenticity',
    'Real-time Validation': 'Real-time Validation',
    'Coming soon - Direct ZATCA API integration': 'Coming soon - Direct ZATCA API integration',
    'Audit Trail': 'Audit Trail',
    'Complete transaction history for compliance': 'Complete transaction history for compliance',
  },
  ar: {
    // Login page
    'VoM Accounting Platform': 'منصة محاسبة الصوت المال',
    'Sign in to your account': 'تسجيل الدخول إلى حسابك',
    'Email Address': 'عنوان البريد الإلكتروني',
    'Password': 'كلمة المرور',
    "I'm not a robot": 'لست روبوت',
    'Sign In': 'تسجيل الدخول',
    'Forgot your password?': 'نسيت كلمة المرور؟',
    'Test Credentials': 'بيانات الاعتماد التجريبية',
    
    // Dashboard
    'VoM Accounting': 'محاسبة الصوت المال',
    'Financial Management Platform': 'منصة إدارة مالية',
    'Overview': 'نظرة عامة',
    'Invoices': 'الفواتير',
    'Expenses': 'المصروفات',
    'Reports': 'التقارير',
    'ZATCA Compliance': 'الامتثال لزاتكا',
    'Quick Actions': 'إجراءات سريعة',
    'New Invoice': 'فاتورة جديدة',
    'Import Data': 'استيراد البيانات',
    
    // Financial Overview
    'Financial Overview': 'نظرة عامة مالية',
    'Track your business performance and key metrics': 'تتبع أداء عملك والمقاييس الرئيسية',
    'Total Revenue': 'إجمالي الإيرادات',
    'Active Invoices': 'الفواتير النشطة',
    'Total Customers': 'إجمالي العملاء',
    'Monthly Expenses': 'المصروفات الشهرية',
    'Revenue Trend': 'اتجاه الإيرادات',
    'Recent Invoices': 'الفواتير الأخيرة',
    'View All Invoices': 'عرض جميع الفواتير',
    
    // Invoice Management
    'Invoice Management': 'إدارة الفواتير',
    'Create, manage and track your invoices': 'إنشاء وإدارة وتتبع فواتيرك',
    'Status': 'الحالة',
    'All Statuses': 'جميع الحالات',
    'Paid': 'مدفوع',
    'Pending': 'معلق',
    'Overdue': 'متأخر',
    'Client': 'العميل',
    'Date': 'التاريخ',
    'Amount': 'المبلغ',
    'Actions': 'الإجراءات',
    'Invoice #': 'رقم الفاتورة',
    'Date Range': 'نطاق التاريخ',
    'Filter': 'تصفية',
    
    // ZATCA
    'Saudi Arabian tax authority compliance and e-invoicing': 'الامتثال لهيئة الزكاة والضريبة والجمارك السعودية والفوترة الإلكترونية',
    'E-Invoice Status': 'حالة الفاتورة الإلكترونية',
    'Compliance Rate': 'معدل الامتثال',
    'QR Code Generation': 'توليد رمز QR',
    'QR Codes Generated': 'رموز QR المولدة',
    'VAT Compliance': 'الامتثال لضريبة القيمة المضافة',
    'Current VAT Rate': 'معدل ضريبة القيمة المضافة الحالي',
    'ZATCA Features': 'ميزات زاتكا',
    'Electronic Invoice Generation': 'توليد الفاتورة الإلكترونية',
    'XML format compliant with ZATCA standards': 'تنسيق XML متوافق مع معايير زاتكا',
    'QR Code Integration': 'تكامل رمز QR',
    'Automatic QR code generation for invoices': 'توليد تلقائي لرمز QR للفواتير',
    'VAT Calculation': 'حساب ضريبة القيمة المضافة',
    'Automated 15% VAT calculation and reporting': 'حساب وإعداد تقارير تلقائية لضريبة القيمة المضافة 15%',
    'Digital Signatures': 'التوقيعات الرقمية',
    'Cryptographic signing for invoice authenticity': 'التوقيع المشفر لصحة الفاتورة',
    'Real-time Validation': 'التحقق في الوقت الفعلي',
    'Coming soon - Direct ZATCA API integration': 'قريباً - تكامل مباشر مع واجهة برمجة تطبيقات زاتكا',
    'Audit Trail': 'مسار التدقيق',
    'Complete transaction history for compliance': 'تاريخ كامل للمعاملات للامتثال',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'ar')) {
      setLanguage(savedLanguage);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  const isRTL = language === 'ar';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
