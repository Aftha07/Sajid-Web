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
    'Logout': 'Logout',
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
    
    // Sales Interface
    'Welcome': 'Welcome',
    'Last Visit Date': 'Last Visit Date',
    'Sales': 'Sales',
    'Customers': 'Customers',
    'Quotations': 'Quotations',
    'Proforma Invoices': 'Proforma Invoices',
    'Invoice': 'Invoice',
    'Debit Notes': 'Debit Notes',
    'Credit Note': 'Credit Note',
    'Customer Receipt': 'Customer Receipt',
    'Customer Receipts': 'Customer Receipts',
    'Sales Transactions': 'Sales Transactions',
    'Purchases': 'Purchases',
    'Vendors': 'Vendors',
    'Purchase Orders': 'Purchase Orders',
    'Bills': 'Bills',
    'Payments': 'Payments',
    'Products/Services': 'Products/Services',
    'Items': 'Items',
    'Services': 'Services',
    'Inventory': 'Inventory',
    'Accounting': 'Accounting',
    'Chart of Accounts': 'Chart of Accounts',
    'Journal Entries': 'Journal Entries',
    'Trial Balance': 'Trial Balance',
    'Support': 'Support',
    
    // Forms
    'Create': 'Create',
    'Save': 'Save',
    'Code': 'Code',
    'Customer Name': 'Customer Name',
    'Account': 'Account',
    'Create associated account in Chart of Accounts': 'Create associated account in Chart of Accounts',
    'Phone': 'Phone',
    'Email': 'Email',
    'VAT Registration Number': 'VAT Registration Number',
    'Opening Balance': 'Opening Balance',
    'Add Your Custom Fields': 'Add Your Custom Fields',
    'Billing Address': 'Billing Address',
    'Street Name': 'Street Name',
    'City': 'City',
    'Country': 'Country',
    'Postal Code': 'Postal Code',
    'Customer Details': 'Customer Details',
    'Outstanding Balance': 'Outstanding Balance',
    'Reference ID': 'Reference ID',
    'Description': 'Description',
    'optional': 'optional',
    'Please select customer': 'Please select customer',
    'Payment Date': 'Payment Date',
    'Cost Center': 'Cost Center',
    'Payment Account': 'Payment Account',
    'Payment Amount': 'Payment Amount',
    'Kind': 'Kind',
    'Issue Date': 'Issue Date',
    'Due Date': 'Due Date',
    'Products / Services': 'Products / Services',
    'Qty': 'Qty',
    'Unit Price': 'Unit Price',
    'Discount %': 'Discount %',
    'Vat %': 'Vat %',
    'Vat Value': 'Vat Value',
    'Add new record': 'Add new record',
    'Clear all': 'Clear all',
    'Discount': 'Discount',
    'Gross': 'Gross',
    'Total Amount': 'Total Amount',
    'Terms and Conditions': 'Terms and Conditions',
    'Notes': 'Notes',
    'Attachments': 'Attachments',
    'Attachments ( Maximum size is 50MB )': 'Attachments ( Maximum size is 50MB )',
    'Choose Files': 'Choose Files',
    'No file chosen': 'No file chosen',
    'Enter terms and conditions': 'Enter terms and conditions',
    'Enter additional notes': 'Enter additional notes',
    'Value of Money': 'Value of Money',
    'All rights reserved © 2025 VoM': 'All rights reserved © 2025 VoM',
    'Quotation': 'Quotation',
    
    // Customer management
    'Add Customer': 'Add Customer',
    'Customer Code': 'Customer Code',
    'Customer Name': 'Customer Name',
    'Search customers...': 'Search customers...',
    'No customers found': 'No customers found',
    'Add Your First Customer': 'Add Your First Customer',
    'Active': 'Active',
    'Inactive': 'Inactive',
    'Back': 'Back',
    'Create': 'Create',
    'Code': 'Code',
    'Account': 'Account',
    'Accounts Receivables': 'Accounts Receivables',
    'Cash': 'Cash',
    'Bank': 'Bank',
    'Create associated account in Chart of Accounts': 'Create associated account in Chart of Accounts',
    'Phone': 'Phone',
    'Email': 'Email',
    'VAT Registration Number': 'VAT Registration Number',
    'Opening Balance': 'Opening Balance',
    'Add Your Custom Fields': 'Add Your Custom Fields',
    'Billing Address': 'Billing Address',
    'Street Name': 'Street Name',
    'City': 'City',
    'Country': 'Country',
    'Postal Code': 'Postal Code',
    'Saudi Arabia': 'Saudi Arabia',
    'UAE': 'UAE',
    'Kuwait': 'Kuwait',
  },
  ar: {
    // Login page
    'VoM Accounting Platform': 'منصة محاسبة الصوت المال',
    'Sign in to your account': 'تسجيل الدخول إلى حسابك',
    'Email Address': 'عنوان البريد الإلكتروني',
    'Password': 'كلمة المرور',
    "I'm not a robot": 'لست روبوت',
    'Sign In': 'تسجيل الدخول',
    'Logout': 'تسجيل الخروج',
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
    
    // Sales Interface
    'Welcome': 'مرحباً',
    'Last Visit Date': 'تاريخ آخر زيارة',
    'Sales': 'المبيعات',
    'Customers': 'العملاء',
    'Quotations': 'عروض الأسعار',
    'Proforma Invoices': 'الفواتير الأولية',
    'Invoice': 'الفاتورة',
    'Debit Notes': 'مذكرات الخصم',
    'Credit Note': 'مذكرة ائتمان',
    'Customer Receipt': 'إيصال العميل',
    'Customer Receipts': 'إيصالات العملاء',
    'Sales Transactions': 'معاملات المبيعات',
    'Purchases': 'المشتريات',
    'Vendors': 'الموردون',
    'Purchase Orders': 'أوامر الشراء',
    'Bills': 'الفواتير',
    'Payments': 'المدفوعات',
    'Products/Services': 'المنتجات/الخدمات',
    'Items': 'العناصر',
    'Services': 'الخدمات',
    'Inventory': 'المخزون',
    'Accounting': 'المحاسبة',
    'Chart of Accounts': 'دليل الحسابات',
    'Journal Entries': 'قيود اليومية',
    'Trial Balance': 'ميزان المراجعة',
    'Support': 'الدعم',
    
    // Forms
    'Create': 'إنشاء',
    'Save': 'حفظ',
    'Code': 'الرمز',
    'Customer Name': 'اسم العميل',
    'Account': 'الحساب',
    'Create associated account in Chart of Accounts': 'إنشاء حساب مرتبط في دليل الحسابات',
    'Phone': 'الهاتف',
    'Email': 'البريد الإلكتروني',
    'VAT Registration Number': 'رقم التسجيل في ضريبة القيمة المضافة',
    'Opening Balance': 'الرصيد الافتتاحي',
    'Add Your Custom Fields': 'إضافة الحقول المخصصة',
    'Billing Address': 'عنوان الفواتير',
    'Street Name': 'اسم الشارع',
    'City': 'المدينة',
    'Country': 'البلد',
    'Postal Code': 'الرمز البريدي',
    'Customer Details': 'تفاصيل العميل',
    'Outstanding Balance': 'الرصيد المستحق',
    'Reference ID': 'الرقم المرجعي',
    'Description': 'الوصف',
    'optional': 'اختياري',
    'Please select customer': 'يرجى اختيار العميل',
    'Payment Date': 'تاريخ الدفع',
    'Cost Center': 'مركز التكلفة',
    'Payment Account': 'حساب الدفع',
    'Payment Amount': 'مبلغ الدفع',
    'Kind': 'النوع',
    'Issue Date': 'تاريخ الإصدار',
    'Due Date': 'تاريخ الاستحقاق',
    'Products / Services': 'المنتجات / الخدمات',
    'Qty': 'الكمية',
    'Unit Price': 'سعر الوحدة',
    'Discount %': 'نسبة الخصم %',
    'Vat %': 'ضريبة القيمة المضافة %',
    'Vat Value': 'قيمة ضريبة القيمة المضافة',
    'Add new record': 'إضافة سجل جديد',
    'Clear all': 'مسح الكل',
    'Discount': 'الخصم',
    'Gross': 'الإجمالي',
    'Total Amount': 'المبلغ الإجمالي',
    'Terms and Conditions': 'الشروط والأحكام',
    'Notes': 'الملاحظات',
    'Attachments': 'المرفقات',
    'Attachments ( Maximum size is 50MB )': 'المرفقات (الحد الأقصى للحجم 50 ميجابايت)',
    'Choose Files': 'اختيار الملفات',
    'No file chosen': 'لم يتم اختيار ملف',
    'Enter terms and conditions': 'أدخل الشروط والأحكام',
    'Enter additional notes': 'أدخل ملاحظات إضافية',
    'Value of Money': 'قيمة المال',
    'All rights reserved © 2025 VoM': 'جميع الحقوق محفوظة © 2025 قيمة المال',
    'Quotation': 'عرض السعر',
    
    // Customer management
    'Add Customer': 'إضافة عميل',
    'Customer Code': 'رمز العميل',
    'Customer Name': 'اسم العميل',
    'Search customers...': 'البحث عن العملاء...',
    'No customers found': 'لم يتم العثور على عملاء',
    'Add Your First Customer': 'أضف عميلك الأول',
    'Active': 'نشط',
    'Inactive': 'غير نشط',
    'Back': 'العودة',
    'Create': 'إنشاء',
    'Code': 'الرمز',
    'Account': 'الحساب',
    'Accounts Receivables': 'حسابات المدينين',
    'Cash': 'نقد',
    'Bank': 'البنك',
    'Create associated account in Chart of Accounts': 'إنشاء حساب مرتبط في دليل الحسابات',
    'Phone': 'الهاتف',
    'Email': 'البريد الإلكتروني',
    'VAT Registration Number': 'رقم تسجيل ضريبة القيمة المضافة',
    'Opening Balance': 'الرصيد الافتتاحي',
    'Add Your Custom Fields': 'أضف حقولك المخصصة',
    'Billing Address': 'عنوان الفوترة',
    'Street Name': 'اسم الشارع',
    'City': 'المدينة',
    'Country': 'البلد',
    'Postal Code': 'الرمز البريدي',
    'Saudi Arabia': 'المملكة العربية السعودية',
    'UAE': 'الإمارات العربية المتحدة',
    'Kuwait': 'الكويت',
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
