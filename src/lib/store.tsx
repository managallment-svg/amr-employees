import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocalState } from '@instinct/files';
import type { AttendanceRow, Company, Employee } from './types';

// Supabase project "AMR". The publishable key is meant to be public: it only identifies the project.
// What protects the data is row level security in the database: every row carries the owner's user id
// and each signed-in person can read and change only their own rows. There is no service key here.
const SUPABASE_URL = 'https://wvcoamgleilungrqcxsd.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_ygVuZsYIN1vOwvJy67QqPQ_0UbFl5Xu';
const PREFS_KEY = 'empapp.auth.v3';

interface AuthSession {
    access_token: string;
    refresh_token: string;
    expires_at: number;
    user: { id: string; email?: string };
}

const MIN_PASSWORD = 8;

function arabicError(status: number, raw: string): string {
    const text = raw.toLowerCase();
    if (text.includes('invalid login')) return 'الإيميل أو كلمة السر غلط.';
    if (text.includes('already registered') || text.includes('already been registered')) return 'الإيميل ده عنده حساب بالفعل. سجّل دخول بيه.';
    if (text.includes('not confirmed')) return 'لازم تأكد الإيميل الأول من الرسالة اللي وصلتلك، وبعدين ادخل.';
    if (text.includes('password should') || text.includes('weak password')) return 'كلمة السر ضعيفة. استخدم ٨ خانات على الأقل بحروف وأرقام.';
    if (text.includes('valid email') || text.includes('invalid email') || text.includes('email address')) return 'اكتب إيميل صحيح.';
    if (text.includes('same password') || text.includes('different from the old')) return 'كلمة السر الجديدة لازم تختلف عن القديمة.';
    if (status === 429 || text.includes('rate limit')) return 'محاولات كتير. استنى شوية وجرّب تاني.';
    if (status === 409 || text.includes('duplicate')) return 'القيمة دي مسجلة قبل كده (الرقم القومي مكرر).';
    if (status === 401 || status === 403) return 'الجلسة انتهت. سجّل دخول تاني.';
    if (status >= 500) return 'السيرفر مشغول دلوقتي. جرّب بعد شوية.';
    return 'حصل خطأ. جرّب تاني.';
}

async function call(path: string, init: RequestInit & { token?: string | null; prefer?: string } = {}) {
    const { token, prefer, headers, ...rest } = init;
    let response: Response;
    try {
        response = await fetch(`${SUPABASE_URL}${path}`, {
            ...rest,
            headers: {
                apikey: PUBLISHABLE_KEY,
                Authorization: `Bearer ${token || PUBLISHABLE_KEY}`,
                'Content-Type': 'application/json',
                ...(prefer ? { Prefer: prefer } : {}),
                ...(headers as Record<string, string> | undefined),
            },
        });
    } catch {
        throw new Error('مفيش اتصال بالإنترنت أو السيرفر مش متاح. جرّب تاني.');
    }
    const body = await response.text();
    let data: any = null;
    try {
        data = body ? JSON.parse(body) : null;
    } catch {
        data = null;
    }
    if (!response.ok) {
        const raw = String(data?.msg || data?.message || data?.error_description || data?.error || '');
        const error: Error & { status?: number; code?: string } = new Error(arabicError(response.status, raw + ' ' + String(data?.code || '')));
        error.status = response.status;
        throw error;
    }
    return data;
}

function toSession(data: any): AuthSession {
    return {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at || Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
        user: { id: data.user.id, email: data.user.email },
    };
}

const cleanEmail = (value: string) => value.trim().toLowerCase();

export interface EmployeeDraft {
    id?: string;
    full_name: string;
    national_id?: string;
    phone?: string;
    whatsapp?: string;
    trade?: string;
    employment_type?: string;
    wage?: number | null;
    wage_period?: string;
    governorate?: string;
    experience_years?: number | null;
    skills?: string;
    rating?: number | null;
    status?: string;
    notes?: string;
}

export interface SignupDraft {
    email: string;
    password: string;
    company_name: string;
}

interface Actions {
    signup: (draft: SignupDraft) => Promise<'signed-in' | 'confirm-email'>;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    updateCompany: (patch: Partial<Company>) => Promise<void>;
    changePassword: (current: string, next: string) => Promise<void>;
    saveEmployee: (draft: EmployeeDraft) => void;
    deleteEmployee: (id: string) => void;
    setAttendance: (employeeId: string, day: string, status: string) => void;
    clearDay: (day: string) => void;
}

interface StoreValue {
    ready: boolean;
    loading: boolean;
    company: Company | null;
    employees: Employee[];
    attendance: AttendanceRow[];
    syncError: string;
    dismissSyncError: () => void;
    actions: Actions;
}

const StoreContext = createContext<StoreValue | null>(null);

export function useApp(): StoreValue {
    const value = useContext(StoreContext);
    if (!value) throw new Error('useApp outside the provider');
    return value;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
    // Only the refresh token is kept on this device (viewer local store) so the person stays signed in.
    const [stored, setStored, storedState] = useLocalState<{ refresh_token: string } | null>(PREFS_KEY, null);
    const [session, setSession] = useState<AuthSession | null>(null);
    const [booted, setBooted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [company, setCompany] = useState<Company | null>(null);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [attendance, setAttendance_] = useState<AttendanceRow[]>([]);
    const [syncError, setSyncError] = useState('');
    const sessionRef = useRef<AuthSession | null>(null);
    const bootStarted = useRef(false);

    const keepSession = useCallback(
        (next: AuthSession | null) => {
            sessionRef.current = next;
            setSession(next);
            try {
                setStored(next ? { refresh_token: next.refresh_token } : null);
            } catch {
                /* the page still works without device storage */
            }
        },
        [setStored],
    );

    // A fresh access token, refreshed a minute before it expires.
    const token = useCallback(async (): Promise<string> => {
        const current = sessionRef.current;
        if (!current) throw new Error('الجلسة انتهت. سجّل دخول تاني.');
        if (current.expires_at - 60 > Math.floor(Date.now() / 1000)) return current.access_token;
        const data = await call('/auth/v1/token?grant_type=refresh_token', {
            method: 'POST',
            body: JSON.stringify({ refresh_token: current.refresh_token }),
        });
        const next = toSession(data);
        keepSession(next);
        return next.access_token;
    }, [keepSession]);

    const api = useCallback(
        async (path: string, init: RequestInit & { prefer?: string } = {}) => call(path, { ...init, token: await token() }),
        [token],
    );

    const wipe = useCallback(() => {
        setCompany(null);
        setEmployees([]);
        setAttendance_([]);
    }, []);

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const userId = sessionRef.current?.user.id;
            const email = sessionRef.current?.user.email || null;
            const [profiles, emps, att] = await Promise.all([
                api('/rest/v1/profiles?select=*'),
                api('/rest/v1/employees?select=*&order=created_at.desc&limit=5000'),
                api('/rest/v1/attendance?select=*&order=day.desc&limit=20000'),
            ]);
            let profile = (profiles || [])[0];
            if (!profile && userId) {
                const made = await api('/rest/v1/profiles', {
                    method: 'POST',
                    prefer: 'return=representation',
                    body: JSON.stringify({ user_id: userId, company_name: '' }),
                });
                profile = (made || [])[0];
            }
            setCompany({
                id: userId || '',
                name: profile?.company_name || '',
                email,
                contact_name: profile?.contact_name || null,
                phone: profile?.phone || null,
                address: profile?.address || null,
                updated_at: profile?.updated_at || new Date().toISOString(),
            });
            setEmployees((emps || []) as Employee[]);
            setAttendance_((att || []) as AttendanceRow[]);
        } finally {
            setLoading(false);
        }
    }, [api]);

    // Restore the previous sign-in once the device store has answered.
    useEffect(() => {
        if (bootStarted.current) return;
        if (!(storedState as any).ready) return;
        bootStarted.current = true;
        (async () => {
            try {
                if (stored && stored.refresh_token) {
                    const data = await call('/auth/v1/token?grant_type=refresh_token', {
                        method: 'POST',
                        body: JSON.stringify({ refresh_token: stored.refresh_token }),
                    });
                    keepSession(toSession(data));
                    await loadAll();
                }
            } catch {
                keepSession(null);
                wipe();
            } finally {
                setBooted(true);
            }
        })();
    }, [stored, storedState, keepSession, loadAll, wipe]);

    // Without a working device store the page must still open.
    useEffect(() => {
        const timer = setTimeout(() => {
            if (!bootStarted.current) {
                bootStarted.current = true;
                setBooted(true);
            }
        }, 2500);
        return () => clearTimeout(timer);
    }, []);

    const fail = useCallback(
        async (error: unknown) => {
            setSyncError(error instanceof Error ? error.message : 'ما اتحفظش. جرّب تاني.');
            try {
                await loadAll();
            } catch {
                /* keep the message above */
            }
        },
        [loadAll],
    );

    const login = useCallback(
        async (emailInput: string, password: string) => {
            const email = cleanEmail(emailInput);
            if (!email) throw new Error('اكتب الإيميل.');
            if (!password) throw new Error('اكتب كلمة السر.');
            const data = await call('/auth/v1/token?grant_type=password', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            });
            keepSession(toSession(data));
            setSyncError('');
            await loadAll();
        },
        [keepSession, loadAll],
    );

    const signup = useCallback(
        async (draft: SignupDraft) => {
            const email = cleanEmail(draft.email);
            const name = draft.company_name.trim();
            if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('اكتب إيميل صحيح.');
            if (name.length < 2) throw new Error('اكتب اسم الشركة.');
            if (draft.password.length < MIN_PASSWORD) throw new Error('كلمة السر لازم ٨ خانات على الأقل.');
            const data = await call('/auth/v1/signup', {
                method: 'POST',
                body: JSON.stringify({ email, password: draft.password, data: { company_name: name } }),
            });
            if (data && data.access_token) {
                keepSession(toSession(data));
                setSyncError('');
                await loadAll();
                return 'signed-in';
            }
            return 'confirm-email';
        },
        [keepSession, loadAll],
    );

    const logout = useCallback(() => {
        const current = sessionRef.current;
        if (current) {
            call('/auth/v1/logout', { method: 'POST', token: current.access_token }).catch(() => undefined);
        }
        keepSession(null);
        wipe();
        setSyncError('');
    }, [keepSession, wipe]);

    const updateCompany = useCallback(
        async (patch: Partial<Company>) => {
            const current = company;
            if (!current) return;
            const name = (patch.name ?? current.name).trim();
            if (name.length < 2) throw new Error('اكتب اسم الشركة.');
            const body = {
                company_name: name,
                contact_name: (patch.contact_name ?? current.contact_name ?? '').toString().trim() || null,
                phone: (patch.phone ?? current.phone ?? '').toString().trim() || null,
                address: (patch.address ?? current.address ?? '').toString().trim() || null,
            };
            await api(`/rest/v1/profiles?user_id=eq.${encodeURIComponent(current.id)}`, {
                method: 'PATCH',
                body: JSON.stringify(body),
            });
            setCompany({ ...current, name, contact_name: body.contact_name, phone: body.phone, address: body.address });
        },
        [api, company],
    );

    const changePassword = useCallback(
        async (currentPassword: string, nextPassword: string) => {
            const email = sessionRef.current?.user.email;
            if (!email) return;
            if (nextPassword.length < MIN_PASSWORD) throw new Error('كلمة السر الجديدة لازم ٨ خانات على الأقل.');
            try {
                await call('/auth/v1/token?grant_type=password', {
                    method: 'POST',
                    body: JSON.stringify({ email, password: currentPassword }),
                });
            } catch {
                throw new Error('كلمة السر الحالية غلط.');
            }
            await api('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password: nextPassword }) });
        },
        [api],
    );

    const saveEmployee = useCallback(
        (draft: EmployeeDraft) => {
            const userId = sessionRef.current?.user.id;
            if (!userId) return;
            const existing = draft.id ? employees.find((row) => row.id === draft.id) : undefined;
            const id = draft.id || (globalThis.crypto && 'randomUUID' in globalThis.crypto ? globalThis.crypto.randomUUID() : '');
            const row = {
                id,
                user_id: userId,
                full_name: draft.full_name.trim(),
                national_id: draft.national_id?.trim() || null,
                phone: draft.phone?.trim() || null,
                whatsapp: draft.whatsapp?.trim() || null,
                trade: draft.trade || null,
                employment_type: draft.employment_type || null,
                wage: draft.wage ?? null,
                wage_period: draft.wage_period || 'monthly',
                governorate: draft.governorate || null,
                experience_years: draft.experience_years ?? null,
                skills: draft.skills?.trim() || null,
                rating: draft.rating ?? null,
                status: draft.status || 'active',
                notes: draft.notes?.trim() || null,
            };
            const view: Employee = { ...row, created_at: existing?.created_at || new Date().toISOString(), updated_at: new Date().toISOString() };
            setEmployees((prev) => [view, ...prev.filter((item) => item.id !== id)]);
            api('/rest/v1/employees?on_conflict=id', {
                method: 'POST',
                prefer: 'resolution=merge-duplicates,return=minimal',
                body: JSON.stringify(row),
            }).catch(fail);
        },
        [api, employees, fail],
    );

    const deleteEmployee = useCallback(
        (id: string) => {
            setEmployees((prev) => prev.filter((item) => item.id !== id));
            setAttendance_((prev) => prev.filter((item) => item.employee_id !== id));
            api(`/rest/v1/employees?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(fail);
        },
        [api, fail],
    );

    const setAttendance = useCallback(
        (employeeId: string, day: string, status: string) => {
            const userId = sessionRef.current?.user.id;
            if (!userId) return;
            const existing = attendance.find((row) => row.employee_id === employeeId && row.day === day);
            const row = { employee_id: employeeId, day, status, user_id: userId, note: existing?.note || null };
            setAttendance_((prev) => [
                { ...row, id: existing?.id || `${employeeId}:${day}`, updated_at: new Date().toISOString() },
                ...prev.filter((item) => !(item.employee_id === employeeId && item.day === day)),
            ]);
            api('/rest/v1/attendance?on_conflict=employee_id,day', {
                method: 'POST',
                prefer: 'resolution=merge-duplicates,return=minimal',
                body: JSON.stringify(row),
            }).catch(fail);
        },
        [api, attendance, fail],
    );

    const clearDay = useCallback(
        (day: string) => {
            setAttendance_((prev) => prev.filter((row) => row.day !== day));
            api(`/rest/v1/attendance?day=eq.${encodeURIComponent(day)}`, { method: 'DELETE' }).catch(fail);
        },
        [api, fail],
    );

    const actions = useMemo<Actions>(
        () => ({ signup, login, logout, updateCompany, changePassword, saveEmployee, deleteEmployee, setAttendance, clearDay }),
        [signup, login, logout, updateCompany, changePassword, saveEmployee, deleteEmployee, setAttendance, clearDay],
    );

    const value: StoreValue = {
        ready: booted,
        loading,
        company: session ? company : null,
        employees: session ? employees : [],
        attendance: session ? attendance : [],
        syncError,
        dismissSyncError: () => setSyncError(''),
        actions,
    };

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
