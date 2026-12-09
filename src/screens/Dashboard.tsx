import React, { useMemo } from 'react';
import { Button, Card, EmptyState, Notice, SectionLabel, Stat } from '../components/ui';
import { IconCalendar, IconUsers } from '../components/icons';
import { useApp } from '../lib/store';
import { TRADES, EMPLOYEE_STATUSES, ATTENDANCE_STATUSES } from '../lib/types';
import { fmtDay, fmtMoney, fmtNumber, initials, labelOf, monthlyWage, todayKey } from '../lib/util';

export function Dashboard({ onTab }: { onTab: (tab: string) => void }) {
    const { company, employees, attendance } = useApp();
    const today = todayKey();

    const active = useMemo(() => employees.filter((row) => (row.status || 'active') === 'active'), [employees]);
    const todayRows = useMemo(() => {
        const ids = new Set(active.map((row) => row.id));
        return attendance.filter((row) => row.day === today && ids.has(row.employee_id));
    }, [attendance, today, active]);
    const present = todayRows.filter((row) => row.status === 'present').length;
    const late = todayRows.filter((row) => row.status === 'late').length;
    const absent = todayRows.filter((row) => row.status === 'absent').length;
    const leave = todayRows.filter((row) => row.status === 'leave').length;
    const marked = todayRows.length;
    const payroll = active.reduce((total, row) => total + monthlyWage(row), 0);

    const byTrade = useMemo(() => {
        const counts = new Map<string, number>();
        active.forEach((row) => {
            const trade = row.trade || 'غير محدد';
            counts.set(trade, (counts.get(trade) ?? 0) + 1);
        });
        const list = Array.from(counts.entries())
            .map(([label, count]) => ({ label, count }))
            .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'ar'));
        return list;
    }, [active]);

    const peak = byTrade.length ? byTrade[0].count : 0;
    const shownTrades = byTrade.slice(0, 8);
    const restCount = byTrade.slice(8).reduce((total, item) => total + item.count, 0);

    const recent = useMemo(
        () =>
            [...employees]
                .sort((a, b) => Date.parse(b.created_at || b.updated_at) - Date.parse(a.created_at || a.updated_at))
                .slice(0, 3),
        [employees],
    );

    const empty = employees.length === 0;

    return (
        <div className="app-stack">
            <div className="app-greeting">
                <div>
                    <p className="app-greeting-hi">نظرة عامة</p>
                    <p className="app-greeting-date">{fmtDay(today)}</p>
                </div>
            </div>

            <div className="app-stats">
                <Stat label="إجمالي الموظفين" value={fmtNumber(employees.length)} note={`${fmtNumber(active.length)} نشط`} />
                <Stat
                    label="حاضرين اليوم"
                    value={marked ? fmtNumber(present + late) : '—'}
                    note={marked ? `من ${fmtNumber(active.length)} نشط` : 'لسه محصلش تسجيل'}
                    tone="teal"
                />
                <Stat
                    label="غائب وإجازة"
                    value={marked ? fmtNumber(absent + leave) : '—'}
                    note={marked ? `${fmtNumber(absent)} غياب · ${fmtNumber(leave)} إجازة` : 'لسه محصلش تسجيل'}
                    tone="ochre"
                />
                <Stat
                    label="الأجور الشهرية التقديرية"
                    value={fmtNumber(payroll)}
                    unit="ج.م"
                    note={active.length ? `لـ ${fmtNumber(active.length)} موظف نشط` : 'من غير موظفين'}
                />
            </div>

            {empty ? (
                <Card>
                    <EmptyState
                        icon={<IconUsers size={26} />}
                        title="ملف الشركة فاضي"
                        body="ابدأ بإضافة أول موظف: الاسم والمهنة والأجر، وبعدها تسجيل الحضور اليومي يبقى دقيقة واحدة."
                        action={
                            <Button onClick={() => onTab('employees')} variant="primary">
                                إضافة موظف
                            </Button>
                        }
                    />
                </Card>
            ) : (
                <>
                    <div className="app-dash-split">
                    <Card>
                        <SectionLabel action={<span className="app-muted">{fmtNumber(byTrade.length)} حرفة</span>}>
                            التوزيع حسب الحرفة
                        </SectionLabel>
                        {byTrade.length ? (
                            <div className="app-bars">
                                {shownTrades.map((item) => (
                                    <div className="app-bar-row" key={item.label}>
                                        <span className="app-bar-label">{item.label}</span>
                                        <span className="app-bar-track">
                                            <span
                                                className="app-bar-fill"
                                                style={{ width: `${peak ? Math.max(6, Math.round((item.count / peak) * 100)) : 0}%` }}
                                            />
                                        </span>
                                        <span className="app-bar-value">{fmtNumber(item.count)}</span>
                                    </div>
                                ))}
                                {restCount ? (
                                    <p className="app-muted app-bars-rest">
                                        و{fmtNumber(restCount)} موظف في {fmtNumber(byTrade.length - shownTrades.length)} حرف تانية
                                    </p>
                                ) : null}
                            </div>
                        ) : (
                            <p className="app-muted">لسه مفيش حرف مسجلة.</p>
                        )}
                    </Card>

                    <Card>
                        <SectionLabel
                            action={
                                <button type="button" className="app-link-btn" onClick={() => onTab('employees')}>
                                    كل الموظفين
                                </button>
                            }
                        >
                            أحدث الإضافات
                        </SectionLabel>
                        <ul className="app-mini-list">
                            {recent.map((row) => (
                                <li key={row.id}>
                                    <span className="app-avatar">{initials(row.full_name)}</span>
                                    <span className="app-mini-main">
                                        <span className="app-mini-name">{row.full_name}</span>
                                        <span className="app-mini-sub">
                                            {row.trade || 'بدون مهنة'}
                                            {row.governorate ? ` · ${row.governorate}` : ''}
                                        </span>
                                    </span>
                                    <span className="app-mini-value">
                                        {row.wage ? fmtMoney(row.wage) : '—'}
                                        <span className="app-mini-period">
                                            {row.wage_period === 'daily' ? 'يومي' : row.wage_period === 'weekly' ? 'أسبوعي' : 'شهري'}
                                        </span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </Card>
                    </div>

                    <Card>
                        <SectionLabel
                            action={
                                <button type="button" className="app-link-btn" onClick={() => onTab('attendance')}>
                                    تسجيل الحضور
                                </button>
                            }
                        >
                            حضور اليوم
                        </SectionLabel>
                        {marked ? (
                            <div className="app-att-summary">
                                {ATTENDANCE_STATUSES.map((status) => {
                                    const count =
                                        status.value === 'present'
                                            ? present
                                            : status.value === 'late'
                                              ? late
                                              : status.value === 'absent'
                                                ? absent
                                                : leave;
                                    return (
                                        <div className="app-att-cell" key={status.value} data-status={status.value}>
                                            <span className="app-att-count">{fmtNumber(count)}</span>
                                            <span className="app-att-label">{status.label}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="app-inline-cta">
                                <IconCalendar size={20} />
                                <p>لسه محصلش تسجيل حضور النهاردة.</p>
                                <Button variant="secondary" size="small" onClick={() => onTab('attendance')}>
                                    سجّل حضور اليوم
                                </Button>
                            </div>
                        )}
                    </Card>
                </>
            )}
        </div>
    );
}
