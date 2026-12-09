import React from 'react';
import { IconCheck, IconChevron, IconSearch, IconStar } from './icons';

export function Button({
    children,
    onClick,
    variant = 'primary',
    size = 'regular',
    type = 'button',
    disabled = false,
    full = false,
    icon,
}: {
    children: React.ReactNode;
    onClick?: () => void;
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'regular' | 'small';
    type?: 'button' | 'submit';
    disabled?: boolean;
    full?: boolean;
    icon?: React.ReactNode;
}) {
    return (
        <button
            type={type}
            className={`app-btn app-btn-${variant} app-btn-${size}${full ? ' app-btn-full' : ''}`}
            onClick={onClick}
            disabled={disabled}
        >
            {icon ? <span className="app-btn-icon">{icon}</span> : null}
            <span>{children}</span>
        </button>
    );
}

export function IconButton({
    children,
    onClick,
    label,
    tone = 'neutral',
    disabled = false,
    href,
}: {
    children: React.ReactNode;
    onClick?: () => void;
    label: string;
    tone?: 'neutral' | 'danger' | 'teal';
    disabled?: boolean;
    href?: string;
}) {
    const className = `app-icon-btn app-icon-btn-${tone}`;
    if (href) {
        return (
            <a className={className} href={href} aria-label={label} title={label} target="_blank" rel="noopener noreferrer">
                {children}
            </a>
        );
    }
    return (
        <button type="button" className={className} onClick={onClick} aria-label={label} title={label} disabled={disabled}>
            {children}
        </button>
    );
}

export function Card({
    children,
    className = '',
    padded = true,
}: {
    children: React.ReactNode;
    className?: string;
    padded?: boolean;
}) {
    return <section className={`app-card${padded ? ' app-card-padded' : ''} ${className}`}>{children}</section>;
}

export function SectionLabel({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
    return (
        <div className="app-section-label">
            <span>{children}</span>
            {action}
        </div>
    );
}

export function Field({
    label,
    hint,
    error,
    children,
    wide = false,
}: {
    label: string;
    hint?: string;
    error?: string;
    children: React.ReactNode;
    wide?: boolean;
}) {
    const child = React.isValidElement(children)
        ? React.cloneElement(children as React.ReactElement<{ ariaLabel?: string }>, { ariaLabel: label })
        : children;
    return (
        <div className={`app-field${wide ? ' app-field-wide' : ''}${error ? ' app-field-error' : ''}`}>
            <span className="app-field-label">{label}</span>
            {child}
            {error ? <span className="app-field-message app-field-message-error">{error}</span> : null}
            {!error && hint ? <span className="app-field-message">{hint}</span> : null}
        </div>
    );
}

export function TextInput({
    value,
    onChange,
    placeholder,
    type = 'text',
    inputMode,
    maxLength,
    dir,
    onEnter,
    ariaLabel,
    autoComplete,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: string;
    autoComplete?: string;
    inputMode?: 'text' | 'numeric' | 'tel' | 'decimal' | 'email';
    maxLength?: number;
    dir?: 'rtl' | 'ltr';
    onEnter?: () => void;
    ariaLabel?: string;
}) {
    return (
        <input
            aria-label={ariaLabel}
            autoComplete={autoComplete}
            className="app-input"
            value={value}
            type={type}
            inputMode={inputMode}
            maxLength={maxLength}
            dir={dir}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
                if (event.key === 'Enter' && onEnter) {
                    event.preventDefault();
                    onEnter();
                }
            }}
        />
    );
}

export function TextArea({
    value,
    onChange,
    placeholder,
    rows = 3,
    ariaLabel,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    rows?: number;
    ariaLabel?: string;
}) {
    return (
        <textarea
            aria-label={ariaLabel}
            className="app-input app-textarea"
            value={value}
            rows={rows}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
        />
    );
}

export function Select({
    value,
    onChange,
    options,
    placeholder,
    ariaLabel,
}: {
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string }[];
    placeholder?: string;
    ariaLabel?: string;
}) {
    return (
        <div className="app-select-wrap">
            <select
                aria-label={ariaLabel}
                className="app-input app-select"
                value={value}
                onChange={(event) => onChange(event.target.value)}
            >
                {placeholder ? <option value="">{placeholder}</option> : null}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <span className="app-select-chevron" aria-hidden="true">
                <IconChevron size={14} />
            </span>
        </div>
    );
}

export function Segmented({
    options,
    value,
    onChange,
    tone = 'ink',
    ariaLabel,
}: {
    options: { value: string; label: string }[];
    value: string;
    onChange: (value: string) => void;
    tone?: 'ink' | 'status';
    ariaLabel?: string;
}) {
    return (
        <div className={`app-segmented app-segmented-${tone}`} role="group" aria-label={ariaLabel}>
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    className={`app-segment${value === option.value ? ' is-active' : ''}`}
                    data-value={option.value}
                    onClick={() => onChange(option.value)}
                    aria-pressed={value === option.value}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

export function Stars({ value, onChange }: { value: number; onChange: (value: number) => void }) {
    return (
        <div className="app-stars" role="group" aria-label="تقييم الأداء">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    className={`app-star${value >= star ? ' is-on' : ''}`}
                    onClick={() => onChange(value === star ? 0 : star)}
                    aria-label={`${star} من 5`}
                    aria-pressed={value >= star}
                >
                    <IconStar size={22} filled={value >= star} />
                </button>
            ))}
        </div>
    );
}

export function Chip({
    children,
    tone = 'neutral',
    dot = false,
}: {
    children: React.ReactNode;
    tone?: 'neutral' | 'teal' | 'red' | 'ochre' | 'indigo';
    dot?: boolean;
}) {
    return (
        <span className={`app-chip app-chip-${tone}`}>
            {dot ? <span className="app-chip-dot" /> : null}
            {children}
        </span>
    );
}

export function EmptyState({
    icon,
    title,
    body,
    action,
}: {
    icon: React.ReactNode;
    title: string;
    body: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="app-empty">
            <span className="app-empty-icon">{icon}</span>
            <p className="app-empty-title">{title}</p>
            <p className="app-empty-body">{body}</p>
            {action ? <div className="app-empty-action">{action}</div> : null}
        </div>
    );
}

export function Stat({
    label,
    value,
    unit,
    note,
    tone = 'ink',
}: {
    label: string;
    value: string;
    unit?: string;
    note?: string;
    tone?: 'ink' | 'teal' | 'ochre';
}) {
    return (
        <div className={`app-stat app-stat-${tone}`}>
            <span className="app-stat-label">{label}</span>
            <span className="app-stat-value">
                {value}
                {unit ? <span className="app-stat-unit">{unit}</span> : null}
            </span>
            {note ? <span className="app-stat-note">{note}</span> : null}
        </div>
    );
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
    return (
        <div className="app-search">
            <span className="app-search-icon" aria-hidden="true">
                <IconSearch size={17} />
            </span>
            <input
                className="app-input app-search-input"
                aria-label={placeholder}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                type="search"
            />
            {value ? (
                <button type="button" className="app-search-clear" onClick={() => onChange('')} aria-label="مسح البحث">
                    مسح
                </button>
            ) : null}
        </div>
    );
}

export function Notice({
    tone = 'note',
    title,
    children,
    action,
}: {
    tone?: 'note' | 'warning' | 'danger' | 'success';
    title?: string;
    children: React.ReactNode;
    action?: React.ReactNode;
}) {
    return (
        <div className={`app-notice app-notice-${tone}`} role={tone === 'danger' ? 'alert' : undefined}>
            <div className="app-notice-body">
                {title ? <p className="app-notice-title">{title}</p> : null}
                <div className="app-notice-text">{children}</div>
            </div>
            {action ? <div className="app-notice-action">{action}</div> : null}
        </div>
    );
}

export function ConfirmRow({
    question,
    onConfirm,
    onCancel,
    confirmLabel = 'تأكيد الحذف',
}: {
    question: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmLabel?: string;
}) {
    return (
        <div className="app-confirm">
            <span>{question}</span>
            <div className="app-confirm-actions">
                <button type="button" className="app-btn app-btn-danger app-btn-small" onClick={onConfirm}>
                    {confirmLabel}
                </button>
                <button type="button" className="app-btn app-btn-ghost app-btn-small" onClick={onCancel}>
                    إلغاء
                </button>
            </div>
        </div>
    );
}

export function Tick({ children }: { children: React.ReactNode }) {
    return (
        <span className="app-tick">
            <IconCheck size={14} />
            {children}
        </span>
    );
}
