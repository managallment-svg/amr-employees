import React, { useState } from 'react';
import { Button, Card, Field, Notice, SectionLabel, TextInput } from '../components/ui';
import { IconLock } from '../components/icons';
import { errorText, fmtNumber } from '../lib/util';
import { useApp } from '../lib/store';

export function Settings() {
    const { company, employees, attendance, actions } = useApp();
    const [name, setName] = useState(company?.name || '');
    const [contact, setContact] = useState(company?.contact_name || '');
    const [phone, setPhone] = useState(company?.phone || '');
    const [address, setAddress] = useState(company?.address || '');
    const [saved, setSaved] = useState(false);
    const [companyError, setCompanyError] = useState<string | null>(null);

    const [current, setCurrent] = useState('');
    const [next, setNext] = useState('');
    const [confirm, setConfirm] = useState('');
    const [codeError, setCodeError] = useState<string | null>(null);
    const [codeDone, setCodeDone] = useState(false);
    const [busy, setBusy] = useState(false);

    const saveCompany = async () => {
        setCompanyError(null);
        try {
            await actions.updateCompany({ name, contact_name: contact, phone, address });
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
        } catch (error) {
            setCompanyError(errorText(error));
        }
    };

    const changePw = async () => {
        setCodeError(null);
        setCodeDone(false);
        if (next !== confirm) {
            setCodeError('كلمة السر الجديدة وتأكيدها مش زي بعض.');
            return;
        }
        setBusy(true);
        try {
            await actions.changePassword(current, next);
            setCodeDone(true);
            setCurrent('');
            setNext('');
            setConfirm('');
        } catch (error) {
            setCodeError(errorText(error));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="app-stack">
            <div className="app-subhead app-subhead-plain">
                <h2 className="app-h2">الإعدادات</h2>
                <span className="app-muted">
                    {fmtNumber(employees.length)} موظف · {fmtNumber(attendance.length)} تسجيل حضور
                </span>
            </div>

            <Card>
                <SectionLabel>بيانات الشركة</SectionLabel>
                <div className="app-form-grid">
                    <Field label="اسم الشركة" wide>
                        <TextInput value={name} onChange={setName} />
                    </Field>
                    <Field label="المسؤول">
                        <TextInput value={contact} onChange={setContact} />
                    </Field>
                    <Field label="الهاتف">
                        <TextInput value={phone} onChange={setPhone} inputMode="tel" dir="ltr" />
                    </Field>
                    <Field label="العنوان" wide>
                        <TextInput value={address} onChange={setAddress} />
                    </Field>
                </div>
                {companyError ? <Notice tone="danger">{companyError}</Notice> : null}
                <div className="app-row-actions">
                    <Button onClick={() => void saveCompany()} disabled={name.trim().length < 2}>
                        حفظ بيانات الشركة
                    </Button>
                    {saved ? <span className="app-saved">تم الحفظ</span> : null}
                </div>
            </Card>

            <Card>
                <SectionLabel>كلمة السر</SectionLabel>
                <div className="app-form-grid">
                    <Field label="كلمة السر الحالية" wide>
                        <TextInput value={current} onChange={setCurrent} type="password" dir="ltr" placeholder="••••••••" />
                    </Field>
                    <Field label="كلمة السر الجديدة" hint="٨ خانات على الأقل">
                        <TextInput value={next} onChange={setNext} type="password" dir="ltr" placeholder="••••••••" />
                    </Field>
                    <Field label="تأكيد كلمة السر الجديدة">
                        <TextInput value={confirm} onChange={setConfirm} type="password" dir="ltr" placeholder="••••••••" />
                    </Field>
                </div>
                {codeError ? <Notice tone="danger">{codeError}</Notice> : null}
                {codeDone ? <Notice tone="success">تم تغيير كلمة السر. استخدمها في الدخول من المرة الجاية.</Notice> : null}
                <div className="app-row-actions">
                    <Button onClick={() => void changePw()} disabled={busy || !current || !next || !confirm}>
                        {busy ? 'لحظة...' : 'تغيير كلمة السر'}
                    </Button>
                </div>
                <p className="app-fineprint"><IconLock size={14} /> كلمة السر مش بتتخزن كنص وماحدش يقدر يشوفها، حتى إحنا.</p>
            </Card>

            <Card>
                <SectionLabel>بياناتك</SectionLabel>
                <Notice tone="note">
                    بياناتك محفوظة على حسابك بالإيميل {company?.email || ''}، وتفتحها من أي جهاز. ماحدش غيرك يقدر يشوفها أو يعدّلها.
                </Notice>
            </Card>

            <Card>
                <SectionLabel>الحساب</SectionLabel>
                <div className="app-row-actions">
                    <Button variant="secondary" onClick={actions.logout}>
                        تسجيل الخروج
                    </Button>
                </div>
                <p className="app-fineprint">
                    الخروج بيقفل الجلسة على الجهاز ده. بياناتك محفوظة، وتدخل تاني بالإيميل وكلمة السر.
                </p>
            </Card>
        </div>
    );
}
