import React, { useRef, useState } from 'react';
import { Button, Card, Field, Notice, TextInput } from '../components/ui';
import { IconBuilding, IconLock } from '../components/icons';
import { errorText } from '../lib/util';
import { useApp } from '../lib/store';

export function Login() {
    const { actions } = useApp();
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const failures = useRef({ count: 0, until: 0 });

    const submit = async () => {
        if (busy) return;
        const now = Date.now();
        if (failures.current.until > now) {
            setError(`محاولات كتير غلط. استنى ${Math.ceil((failures.current.until - now) / 1000)} ثانية وجرّب تاني.`);
            return;
        }
        setBusy(true);
        setError(null);
        setInfo(null);
        try {
            if (mode === 'login') {
                await actions.login(email, password);
            } else {
                const result = await actions.signup({ email, password, company_name: name });
                if (result === 'confirm-email') {
                    setInfo('اتبعتلك رسالة على الإيميل. افتحها واضغط على رابط التأكيد، وبعدين ارجع هنا وادخل.');
                    setMode('login');
                    setPassword('');
                }
            }
            failures.current = { count: 0, until: 0 };
        } catch (problem) {
            failures.current.count += 1;
            if (failures.current.count >= 5) failures.current = { count: 0, until: Date.now() + 30000 };
            setError(errorText(problem));
        } finally {
            setBusy(false);
        }
    };

    const switchMode = (next: 'login' | 'signup') => {
        setMode(next);
        setError(null);
        setInfo(null);
    };

    return (
        <div className="app-auth">
            <div className="app-brand-block">
                <span className="app-mark app-mark-large">
                    <IconBuilding size={24} />
                </span>
                <h1 className="app-title">إدارة موظفي الشركة</h1>
                <p className="app-lead">
                    سجل واحد لكل عامل وحرفي: بياناته، أجره، حضوره اليومي، وتقييمه. كل شخص بيعمل حسابه بإيميله وكلمة سره، وبياناته ماحدش غيره يشوفها.
                </p>
            </div>

            <Card>
                <div className="app-auth-tabs" role="tablist">
                    <button type="button" role="tab" aria-selected={mode === 'login'} className={`app-auth-tab${mode === 'login' ? ' is-active' : ''}`} onClick={() => switchMode('login')}>
                        تسجيل الدخول
                    </button>
                    <button type="button" role="tab" aria-selected={mode === 'signup'} className={`app-auth-tab${mode === 'signup' ? ' is-active' : ''}`} onClick={() => switchMode('signup')}>
                        حساب جديد
                    </button>
                </div>

                <div className="app-form-grid">
                    {mode === 'signup' ? (
                        <Field label="اسم الشركة" wide>
                            <TextInput value={name} onChange={setName} placeholder="مثال: شركة النور للمقاولات" />
                        </Field>
                    ) : null}
                    <Field label="الإيميل" wide>
                        <TextInput value={email} onChange={setEmail} type="email" inputMode="email" dir="ltr" placeholder="name@example.com" autoComplete="email" />
                    </Field>
                    <Field label="كلمة السر" hint={mode === 'signup' ? '٨ خانات على الأقل.' : undefined} wide>
                        <TextInput
                            value={password}
                            onChange={setPassword}
                            type="password"
                            placeholder="••••••••"
                            dir="ltr"
                            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                            onEnter={() => void submit()}
                        />
                    </Field>
                </div>

                {info ? <Notice tone="success">{info}</Notice> : null}
                {error ? <Notice tone="danger">{error}</Notice> : null}

                <Button full onClick={() => void submit()} disabled={busy}>
                    {busy ? 'لحظة...' : mode === 'login' ? 'دخول' : 'إنشاء الحساب'}
                </Button>
            </Card>

            <p className="app-fineprint app-fineprint-center">
                <IconLock size={14} />
                كل حساب معزول: مفيش حد يقدر يفتح بيانات حساب غير صاحبه.
            </p>
        </div>
    );
}
