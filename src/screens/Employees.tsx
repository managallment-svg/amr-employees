import React, { useMemo, useState } from 'react';
import {
    Button,
    Card,
    Chip,
    ConfirmRow,
    EmptyState,
    Field,
    IconButton,
    SearchInput,
    SectionLabel,
    Segmented,
    Select,
    Stars,
    TextArea,
    TextInput,
} from '../components/ui';
import {
    IconBack,
    IconEdit,
    IconPhone,
    IconPlus,
    IconTrash,
    IconUsers,
    IconWhatsApp,
} from '../components/icons';
import { useApp, type EmployeeDraft } from '../lib/store';
import {
    EMPLOYEE_STATUSES,
    EMPLOYMENT_TYPES,
    GOVERNORATES,
    TRADES,
    WAGE_PERIODS,
    type Employee,
} from '../lib/types';
import { fmtMoney, fmtNumber, initials, labelOf, normText, normalizeDigits, parseAmount, telLink, whatsappLink } from '../lib/util';

const statusTone = (status: string | null | undefined) =>
    status === 'suspended' ? 'ochre' : status === 'ended' ? 'neutral' : 'teal';

function EmployeeCard({
    row,
    onEdit,
    onDelete,
}: {
    row: Employee;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const [confirming, setConfirming] = useState(false);
    const call = telLink(row.phone);
    const chat = whatsappLink(row.whatsapp || row.phone);

    return (
        <article className="app-emp">
            <div className="app-emp-top">
                <span className="app-avatar app-avatar-teal">{initials(row.full_name)}</span>
                <div className="app-emp-id">
                    <h3 className="app-emp-name">{row.full_name}</h3>
                    <p className="app-emp-sub">
                        {row.trade || 'بدون مهنة'}
                        {row.governorate ? ` · ${row.governorate}` : ''}
                        {row.experience_years ? ` · خبرة ${fmtNumber(row.experience_years)} سنة` : ''}
                    </p>
                </div>
                <Chip tone={statusTone(row.status)}>{labelOf(EMPLOYEE_STATUSES, row.status) || 'نشط'}</Chip>
            </div>

            <div className="app-emp-facts">
                <div className="app-emp-fact">
                    <span>الأجر</span>
                    <strong>{row.wage ? fmtMoney(row.wage) : '—'}</strong>
                    <em>{labelOf(WAGE_PERIODS, row.wage_period) || 'شهري'}</em>
                </div>
                <div className="app-emp-fact">
                    <span>نوع التوظيف</span>
                    <strong>{labelOf(EMPLOYMENT_TYPES, row.employment_type) || '—'}</strong>
                </div>
                <div className="app-emp-fact">
                    <span>التقييم</span>
                    <strong className="app-emp-rating">
                        {row.rating ? `${row.rating} من 5` : 'بدون'}
                    </strong>
                </div>
            </div>

            {row.skills ? <p className="app-emp-skills">{row.skills}</p> : null}

            {confirming ? (
                <ConfirmRow
                    question={`تحذف ${row.full_name} من الملف؟`}
                    onConfirm={() => {
                        setConfirming(false);
                        onDelete();
                    }}
                    onCancel={() => setConfirming(false)}
                />
            ) : (
                <div className="app-emp-actions">
                    {call ? (
                        <IconButton href={call} label="اتصال" tone="teal">
                            <IconPhone size={17} />
                        </IconButton>
                    ) : null}
                    {chat ? (
                        <IconButton href={chat} label="مراسلة واتساب" tone="teal">
                            <IconWhatsApp size={17} />
                        </IconButton>
                    ) : null}
                    <span className="app-emp-spacer" />
                    <IconButton onClick={onEdit} label="تعديل">
                        <IconEdit size={17} />
                    </IconButton>
                    <IconButton onClick={() => setConfirming(true)} label="حذف" tone="danger">
                        <IconTrash size={17} />
                    </IconButton>
                </div>
            )}
        </article>
    );
}

function EmployeeForm({ row, onDone }: { row: Employee | null; onDone: () => void }) {
    const { actions, employees } = useApp();
    const [draft, setDraft] = useState<EmployeeDraft>({
        id: row?.id,
        full_name: row?.full_name || '',
        national_id: row?.national_id || '',
        phone: row?.phone || '',
        whatsapp: row?.whatsapp || '',
        trade: row?.trade || '',
        employment_type: row?.employment_type || 'permanent',
        wage: row?.wage ?? null,
        wage_period: row?.wage_period || 'monthly',
        governorate: row?.governorate || '',
        experience_years: row?.experience_years ?? null,
        skills: row?.skills || '',
        rating: row?.rating ?? 0,
        status: row?.status || 'active',
        notes: row?.notes || '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [wageText, setWageText] = useState(row?.wage ? String(row.wage) : '');
    const [experienceText, setExperienceText] = useState(
        row?.experience_years !== null && row?.experience_years !== undefined ? String(row.experience_years) : '',
    );

    const set = (patch: Partial<EmployeeDraft>) => setDraft((prev) => ({ ...prev, ...patch }));

    const save = () => {
        const next: Record<string, string> = {};
        if (draft.full_name.trim().length < 3) next.full_name = 'اكتب الاسم بالكامل.';
        const nid = normalizeDigits(draft.national_id).replace(/\D/g, '');
        if (nid && nid.length !== 14) next.national_id = 'الرقم القومي ١٤ رقم.';
        else if (nid && employees.some((item) => item.id !== draft.id && normalizeDigits(item.national_id).replace(/\D/g, '') === nid)) {
            next.national_id = 'الرقم القومي ده مسجل لموظف تاني.';
        }
        if (draft.phone && normalizeDigits(draft.phone).replace(/\D/g, '').length < 8) next.phone = 'رقم الهاتف ناقص.';
        if (draft.whatsapp && normalizeDigits(draft.whatsapp).replace(/\D/g, '').length < 8) next.whatsapp = 'رقم الواتساب ناقص.';
        const wage = parseAmount(wageText);
        if (wage !== null && (Number.isNaN(wage) || wage > 10000000)) next.wage = 'اكتب الأجر أرقام بس.';
        const years = parseAmount(experienceText);
        if (years !== null && (Number.isNaN(years) || years > 60)) next.experience = 'سنين الخبرة من ٠ لـ ٦٠.';
        setErrors(next);
        if (Object.keys(next).length) return;
        actions.saveEmployee({
            ...draft,
            national_id: nid,
            wage,
            experience_years: years,
        });
        onDone();
    };

    return (
        <div className="app-stack">
            <div className="app-subhead">
                <button type="button" className="app-back" onClick={onDone}>
                    <IconBack size={18} />
                    رجوع
                </button>
                <h2 className="app-h2">{row ? 'تعديل بيانات الموظف' : 'موظف جديد'}</h2>
            </div>

            <Card>
                <SectionLabel>البيانات الأساسية</SectionLabel>
                <div className="app-form-grid">
                    <Field label="الاسم بالكامل" error={errors.full_name} wide>
                        <TextInput value={draft.full_name} onChange={(value) => set({ full_name: value })} placeholder="الاسم الرباعي" />
                    </Field>
                    <Field label="الرقم القومي" error={errors.national_id} hint="١٤ رقم">
                        <TextInput
                            value={draft.national_id || ''}
                            onChange={(value) => set({ national_id: value })}
                            inputMode="numeric"
                            maxLength={14}
                            dir="ltr"
                            placeholder="00000000000000"
                        />
                    </Field>
                    <Field label="المحافظة">
                        <Select
                            value={draft.governorate || ''}
                            onChange={(value) => set({ governorate: value })}
                            options={GOVERNORATES.map((item) => ({ value: item, label: item }))}
                            placeholder="اختار المحافظة"
                        />
                    </Field>
                    <Field label="الهاتف" error={errors.phone} hint="بيظهر عليه زر الاتصال">
                        <TextInput
                            value={draft.phone || ''}
                            onChange={(value) => set({ phone: value, whatsapp: draft.whatsapp === draft.phone ? value : draft.whatsapp })}
                            inputMode="tel"
                            dir="ltr"
                            placeholder="01xxxxxxxxx"
                        />
                    </Field>
                    <Field label="واتساب" error={errors.whatsapp} hint="سيب مكانه فاضي لو هو نفس الرقم">
                        <TextInput
                            value={draft.whatsapp || ''}
                            onChange={(value) => set({ whatsapp: value })}
                            inputMode="tel"
                            dir="ltr"
                            placeholder="01xxxxxxxxx"
                        />
                    </Field>
                </div>
            </Card>

            <Card>
                <SectionLabel>الوظيفة والأجر</SectionLabel>
                <div className="app-form-grid">
                    <Field label="المهنة" wide>
                        <Select
                            value={draft.trade || ''}
                            onChange={(value) => set({ trade: value })}
                            options={TRADES.map((item) => ({ value: item, label: item }))}
                            placeholder="اختار الحرفة"
                        />
                    </Field>
                    <Field label="نوع التوظيف" wide>
                        <Segmented
                            options={EMPLOYMENT_TYPES}
                            value={draft.employment_type || 'permanent'}
                            onChange={(value) => set({ employment_type: value })}
                        />
                    </Field>
                    <Field label="الأجر" error={errors.wage}>
                        <TextInput value={wageText} onChange={setWageText} inputMode="decimal" dir="ltr" placeholder="0" />
                    </Field>
                    <Field label="دورية الأجر">
                        <Segmented
                            options={WAGE_PERIODS}
                            value={draft.wage_period || 'monthly'}
                            onChange={(value) => set({ wage_period: value })}
                        />
                    </Field>
                    <Field label="سنين الخبرة" error={errors.experience}>
                        <TextInput value={experienceText} onChange={setExperienceText} inputMode="numeric" dir="ltr" placeholder="0" />
                    </Field>
                    <Field label="الحالة">
                        <Segmented
                            options={EMPLOYEE_STATUSES}
                            value={draft.status || 'active'}
                            onChange={(value) => set({ status: value })}
                        />
                    </Field>
                </div>
            </Card>

            <Card>
                <SectionLabel>التقييم والمهارات</SectionLabel>
                <div className="app-form-grid">
                    <Field label="تقييم الأداء" wide hint="اضغط على النجمة، والضغط تاني بيشيل التقييم.">
                        <Stars value={draft.rating || 0} onChange={(value) => set({ rating: value })} />
                    </Field>
                    <Field label="المهارات" wide>
                        <TextArea
                            value={draft.skills || ''}
                            onChange={(value) => set({ skills: value })}
                            placeholder="مثال: نجارة موبيليا، تركيب أبواب، شغل تشطيبات"
                        />
                    </Field>
                    <Field label="ملاحظات" wide>
                        <TextArea value={draft.notes || ''} onChange={(value) => set({ notes: value })} placeholder="أي حاجة تحب تفتكرها عنه" rows={2} />
                    </Field>
                </div>
            </Card>

            <div className="app-form-actions">
                <Button onClick={save}>{row ? 'حفظ التعديلات' : 'إضافة الموظف'}</Button>
                <Button variant="ghost" onClick={onDone}>
                    إلغاء
                </Button>
            </div>
        </div>
    );
}

export function Employees() {
    const { employees, actions } = useApp();
    const [view, setView] = useState<'list' | 'form'>('list');
    const [editing, setEditing] = useState<Employee | null>(null);
    const [query, setQuery] = useState('');
    const [trade, setTrade] = useState('');
    const [status, setStatus] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    const filtered = useMemo(() => {
        const needle = normText(query);
        return employees.filter((row) => {
            if (trade && row.trade !== trade) return false;
            if (status && (row.status || 'active') !== status) return false;
            if (!needle) return true;
            const haystack = normText(
                [row.full_name, row.phone, row.whatsapp, row.national_id, row.trade, row.governorate, row.skills]
                    .filter(Boolean)
                    .join(' '),
            );
            return haystack.includes(needle);
        });
    }, [employees, query, trade, status]);

    const filtersOn = Boolean(trade || status);

    if (view === 'form') {
        return (
            <EmployeeForm
                row={editing}
                onDone={() => {
                    setView('list');
                    setEditing(null);
                }}
            />
        );
    }

    return (
        <div className="app-stack">
            <div className="app-toolbar">
                <SearchInput value={query} onChange={setQuery} placeholder="ابحث بالاسم أو الرقم أو المهنة" />
                <Button
                    icon={<IconPlus size={18} />}
                    onClick={() => {
                        setEditing(null);
                        setView('form');
                    }}
                >
                    موظف جديد
                </Button>
            </div>

            <div className="app-filter-row">
                <button
                    type="button"
                    className={`app-filter-toggle${filtersOn ? ' is-on' : ''}`}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    تصفية{filtersOn ? ' (مفعلة)' : ''}
                </button>
                <span className="app-muted">
                    {fmtNumber(filtered.length)} من {fmtNumber(employees.length)} موظف
                </span>
                {filtersOn ? (
                    <button
                        type="button"
                        className="app-link-btn"
                        onClick={() => {
                            setTrade('');
                            setStatus('');
                        }}
                    >
                        مسح التصفية
                    </button>
                ) : null}
            </div>

            {showFilters ? (
                <Card>
                    <div className="app-form-grid">
                        <Field label="الحرفة">
                            <Select
                                value={trade}
                                onChange={setTrade}
                                options={TRADES.map((item) => ({ value: item, label: item }))}
                                placeholder="كل الحرف"
                            />
                        </Field>
                        <Field label="الحالة">
                            <Select
                                value={status}
                                onChange={setStatus}
                                options={EMPLOYEE_STATUSES}
                                placeholder="كل الحالات"
                            />
                        </Field>
                    </div>
                </Card>
            ) : null}

            {employees.length === 0 ? (
                <Card>
                    <EmptyState
                        icon={<IconUsers size={26} />}
                        title="مفيش موظفين لسه"
                        body="أضف أول موظف بالاسم والمهنة والأجر. بعدها تقدر تسجل حضوره اليومي وتتابع أجوره في اللوحة."
                        action={
                            <Button
                                onClick={() => {
                                    setEditing(null);
                                    setView('form');
                                }}
                            >
                                إضافة أول موظف
                            </Button>
                        }
                    />
                </Card>
            ) : filtered.length === 0 ? (
                <Card>
                    <EmptyState
                        icon={<IconUsers size={26} />}
                        title="مفيش نتايج"
                        body="مفيش موظف مطابق للبحث أو التصفية دي. جرّب كلمة تانية أو امسح التصفية."
                        action={
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    setQuery('');
                                    setTrade('');
                                    setStatus('');
                                }}
                            >
                                مسح البحث والتصفية
                            </Button>
                        }
                    />
                </Card>
            ) : (
                <div className="app-emp-grid">
                    {filtered.map((row) => (
                        <EmployeeCard
                            key={row.id}
                            row={row}
                            onEdit={() => {
                                setEditing(row);
                                setView('form');
                            }}
                            onDelete={() => actions.deleteEmployee(row.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
