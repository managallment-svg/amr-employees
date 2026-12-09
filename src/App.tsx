import React, { useState } from 'react';
import { FileCard } from '@instinct/files';
import { InstallPrompt } from './components/InstallPrompt';
import { Notice } from './components/ui';
import { IconCalendar, IconGrid, IconSettings, IconUsers } from './components/icons';
import { AppProvider, useApp } from './lib/store';
import { Attendance } from './screens/Attendance';
import { Dashboard } from './screens/Dashboard';
import { Employees } from './screens/Employees';
import { Login } from './screens/Login';
import { Settings } from './screens/Settings';

const TABS = [
    { id: 'dashboard', label: 'اللوحة', icon: <IconGrid size={19} /> },
    { id: 'employees', label: 'الموظفين', icon: <IconUsers size={19} /> },
    { id: 'attendance', label: 'الحضور', icon: <IconCalendar size={19} /> },
    { id: 'settings', label: 'الإعدادات', icon: <IconSettings size={19} /> },
];

function Shell() {
    const { company, employees, ready, loading, syncError, dismissSyncError } = useApp();
    const [tab, setTab] = useState('dashboard');

    if (!ready || (loading && !company)) {
        return (
            <div className="app">
                <div className="app-auth">
                    <p className="app-lead" role="status">لحظة، بنفتح حسابك...</p>
                </div>
            </div>
        );
    }

    if (!company) {
        return (
            <div className="app">
                <Login />
            </div>
        );
    }

    const initial = company.name.trim().charAt(0) || (company.email || 'ش').charAt(0).toUpperCase();

    return (
        <div className="app">
            <header className="app-bar">
                <span className="app-mark" aria-hidden="true">
                    {initial}
                </span>
                <div className="app-bar-text">
                    <p className="app-bar-name">{company.name || company.email}</p>
                    <p className="app-bar-meta">
                        <span>{employees.length} موظف</span>

                    </p>
                </div>
            </header>

            <InstallPrompt />

            <nav className="app-tabs" aria-label="أقسام التطبيق">
                {TABS.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        className={`app-tab${tab === item.id ? ' is-active' : ''}`}
                        onClick={() => setTab(item.id)}
                        aria-current={tab === item.id ? 'page' : undefined}
                    >
                        {item.icon}
                        <span>{item.label}</span>
                    </button>
                ))}
            </nav>

            <main className="app-main">
                {syncError ? (
                    <div role="alert">
                        <Notice tone="danger">{syncError}</Notice>
                        <button type="button" className="app-back" onClick={dismissSyncError}>إخفاء</button>
                    </div>
                ) : null}
                {tab === 'dashboard' ? <Dashboard onTab={setTab} /> : null}
                {tab === 'employees' ? <Employees /> : null}
                {tab === 'attendance' ? <Attendance /> : null}
                {tab === 'settings' ? <Settings /> : null}
            </main>
        </div>
    );
}

export function App() {
    return (
        <AppProvider>
            <div className="app-root">
                <FileCard lang="ar" dir="rtl">
                    <Shell />
                </FileCard>
            </div>
        </AppProvider>
    );
}
