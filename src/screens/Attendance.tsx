import React, { useMemo, useState } from 'react';
import { Button, Card, Chip, EmptyState, Notice, SectionLabel, Segmented } from '../components/ui';
import { IconCalendar, IconBack } from '../components/icons';
import { useApp } from '../lib/store';
import { ATTENDANCE_STATUSES } from '../lib/types';
import { fmtDay, fmtNumber, initials, shiftDay, todayKey } from '../lib/util';

export function Attendance() {
    const { employees, attendance, actions } = useApp();
    const [day, setDay] = useState(todayKey());
    const [confirmClear, setConfirmClear] = useState(false);

    const active = useMemo(
        () => employees.filter((row) => (row.status || 'active') === 'active'),
        [employees],
    );
    const hidden = employees.length - active.length;

    const activeIds = useMemo(() => new Set(active.map((row) => row.id)), [active]);
    const dayRows = useMemo(
        () => attendance.filter((row) => row.day === day && activeIds.has(row.employee_id)),
        [attendance, day, activeIds],
    );
    const byEmployee = useMemo(() => {
        const map = new Map<string, string>();
        dayRows.forEach((row) => map.set(row.employee_id, row.status));
        return map;
    }, [dayRows]);

    const counts = ATTENDANCE_STATUSES.map((status) => ({
        ...status,
        count: dayRows.filter((row) => row.status === status.value).length,
    }));
    const marked = dayRows.length;
    const isToday = day === todayKey();

    return (
        <div className="app-stack">
            <Card>
                <div className="app-day-nav">
                    <button type="button" className="app-day-step" onClick={() => setDay(shiftDay(day, -1))} aria-label="اليوم السابق">
                        <IconBack size={18} />
                    </button>
                    <div className="app-day-main">
                        <p className="app-day-title">{fmtDay(day)}</p>
                        <p className="app-day-sub">
                            {isToday ? 'النهاردة' : 'يوم محدد'} · {fmtNumber(marked)} من {fmtNumber(active.length)} مسجل
                        </p>
                    </div>
                    <button
                        type="button"
                        className="app-day-step app-day-step-next"
                        onClick={() => setDay(shiftDay(day, 1))}
                        aria-label="اليوم التالي"
                    >
                        <IconBack size={18} />
                    </button>
                </div>
                <div className="app-day-tools">
                    <label className="app-date-field">
                        <IconCalendar size={16} />
                        <input type="date" value={day} onChange={(event) => setDay(event.target.value || todayKey())} />
                    </label>
                    {!isToday ? (
                        <button type="button" className="app-link-btn" onClick={() => setDay(todayKey())}>
                            رجّع للنهاردة
                        </button>
                    ) : null}
                </div>
                <div className="app-att-summary">
                    {counts.map((status) => (
                        <div className="app-att-cell" key={status.value} data-status={status.value}>
                            <span className="app-att-count">{fmtNumber(status.count)}</span>
                            <span className="app-att-label">{status.label}</span>
                        </div>
                    ))}
                </div>
                <div className="app-row-actions">
                    <Button
                        variant="secondary"
                        size="small"
                        onClick={() => active.forEach((row) => { if (!byEmployee.has(row.id)) actions.setAttendance(row.id, day, 'present'); })}
                        disabled={!active.length || active.every((row) => byEmployee.has(row.id))}
                    >
                        الباقي حاضر
                    </Button>
                    {marked ? (
                        <Button variant="ghost" size="small" onClick={() => setConfirmClear(true)}>
                            مسح تسجيل اليوم
                        </Button>
                    ) : null}
                </div>
                {confirmClear ? (
                    <div className="app-confirm">
                        <span>هتمسح كل تسجيلات {fmtDay(day)}؟</span>
                        <div className="app-confirm-actions">
                            <button
                                type="button"
                                className="app-btn app-btn-danger app-btn-small"
                                onClick={() => {
                                    actions.clearDay(day);
                                    setConfirmClear(false);
                                }}
                            >
                                امسح
                            </button>
                            <button type="button" className="app-btn app-btn-ghost app-btn-small" onClick={() => setConfirmClear(false)}>
                                إلغاء
                            </button>
                        </div>
                    </div>
                ) : null}
            </Card>

            {active.length === 0 ? (
                <Card>
                    <EmptyState
                        icon={<IconCalendar size={26} />}
                        title="مفيش موظفين نشطين"
                        body="الحضور بيتسجل للموظفين النشطين بس. ضيف موظف من تبويب الموظفين الأول."
                    />
                </Card>
            ) : (
                <div className="app-stack-tight">
                    <SectionLabel action={<span className="app-muted">{fmtNumber(active.length)} موظف</span>}>
                        سجل الحضور
                    </SectionLabel>
                    {active.map((row) => (
                        <div className="app-att-row" key={row.id}>
                            <div className="app-att-person">
                                <span className="app-avatar app-avatar-sm">{initials(row.full_name)}</span>
                                <div className="app-att-name">
                                    <strong>{row.full_name}</strong>
                                    <span>{row.trade || 'بدون مهنة'}</span>
                                </div>
                                {byEmployee.get(row.id) ? (
                                    <Chip tone={byEmployee.get(row.id) === 'absent' ? 'red' : byEmployee.get(row.id) === 'leave' ? 'indigo' : 'teal'} dot>
                                        {ATTENDANCE_STATUSES.find((status) => status.value === byEmployee.get(row.id))?.label}
                                    </Chip>
                                ) : (
                                    <span className="app-att-unset">لسه</span>
                                )}
                            </div>
                            <Segmented
                                options={ATTENDANCE_STATUSES}
                                value={byEmployee.get(row.id) || ''}
                                onChange={(value) => actions.setAttendance(row.id, day, value)}
                                tone="status"
                                ariaLabel={`حضور ${row.full_name}`}
                            />
                        </div>
                    ))}
                    {hidden > 0 ? (
                        <p className="app-muted app-att-foot">
                            فيه {fmtNumber(hidden)} موظف موقوف أو منتهي مش ظاهرين هنا.
                        </p>
                    ) : null}
                </div>
            )}
        </div>
    );
}
