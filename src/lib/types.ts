export const TRADES = [
    'نجار',
    'حداد',
    'كهربائي',
    'سباك',
    'نقاش (دهانات)',
    'محارة ومباني',
    'سيراميك وبلاط',
    'جبس بورد',
    'ألوميتال وزجاج',
    'تكييف وتبريد',
    'لحام',
    'خراطة وتشغيل معادن',
    'ميكانيكا سيارات',
    'عزل وأسطح',
    'عمالة عامة',
    'سائق',
];

export const GOVERNORATES = [
    'القاهرة',
    'الجيزة',
    'الإسكندرية',
    'القليوبية',
    'الشرقية',
    'الدقهلية',
    'البحيرة',
    'المنوفية',
    'الغربية',
    'كفر الشيخ',
    'دمياط',
    'بورسعيد',
    'الإسماعيلية',
    'السويس',
    'شمال سيناء',
    'جنوب سيناء',
    'الفيوم',
    'بني سويف',
    'المنيا',
    'أسيوط',
    'سوهاج',
    'قنا',
    'الأقصر',
    'أسوان',
    'البحر الأحمر',
    'الوادي الجديد',
    'مطروح',
];

export interface Option {
    value: string;
    label: string;
}

export const EMPLOYMENT_TYPES: Option[] = [
    { value: 'permanent', label: 'دائم' },
    { value: 'temporary', label: 'مؤقت' },
    { value: 'daily', label: 'باليومية' },
    { value: 'contract', label: 'بالمقاولة' },
];

export const WAGE_PERIODS: Option[] = [
    { value: 'monthly', label: 'شهري' },
    { value: 'weekly', label: 'أسبوعي' },
    { value: 'daily', label: 'يومي' },
];

export const EMPLOYEE_STATUSES: Option[] = [
    { value: 'active', label: 'نشط' },
    { value: 'suspended', label: 'موقوف' },
    { value: 'ended', label: 'منتهي' },
];

export const ATTENDANCE_STATUSES: Option[] = [
    { value: 'present', label: 'حاضر' },
    { value: 'absent', label: 'غائب' },
    { value: 'leave', label: 'إجازة' },
    { value: 'late', label: 'متأخر' },
];

export interface Company {
    id: string;
    name: string;
    email?: string | null;
    contact_name?: string | null;
    phone?: string | null;
    address?: string | null;
    created_at?: string | null;
    updated_at: string;
}

export interface Employee {
    id: string;
    user_id?: string;
    full_name: string;
    national_id?: string | null;
    phone?: string | null;
    whatsapp?: string | null;
    trade?: string | null;
    employment_type?: string | null;
    wage?: number | null;
    wage_period?: string | null;
    governorate?: string | null;
    experience_years?: number | null;
    skills?: string | null;
    rating?: number | null;
    status?: string | null;
    notes?: string | null;
    created_at?: string | null;
    updated_at: string;
}

export interface AttendanceRow {
    id: string;
    user_id?: string;
    employee_id: string;
    day: string;
    status: string;
    note?: string | null;
    updated_at: string;
}

export interface Database {
    companies: Company[];
    employees: Employee[];
    attendance: AttendanceRow[];
}

export const emptyDatabase = (): Database => ({
    companies: [],
    employees: [],
    attendance: [],
});


