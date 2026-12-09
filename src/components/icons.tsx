import React from 'react';

interface IconProps {
    size?: number;
    className?: string;
}

const base = (size: number) => ({
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: 'false' as const,
});

export const IconGrid = ({ size = 20, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </svg>
);

export const IconUsers = ({ size = 20, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <circle cx="9" cy="8" r="3.2" />
        <path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
        <path d="M16 5.6a3 3 0 0 1 0 5.6" />
        <path d="M17.5 14.8c2 .6 3.3 2.3 3.3 4.7" />
    </svg>
);

export const IconCalendar = ({ size = 20, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
        <path d="M3.5 9.5h17" />
        <path d="M8 3.5v3M16 3.5v3" />
        <path d="M8.5 14.2l2.2 2.2 4.3-4.3" />
    </svg>
);

export const IconSettings = ({ size = 20, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
        <circle cx="15" cy="7" r="2.2" />
        <circle cx="9" cy="17" r="2.2" />
    </svg>
);

export const IconPlus = ({ size = 20, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M12 5v14M5 12h14" />
    </svg>
);

export const IconSearch = ({ size = 18, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <circle cx="10.8" cy="10.8" r="6.3" />
        <path d="M15.5 15.5l4 4" />
    </svg>
);

export const IconPhone = ({ size = 18, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M6.2 3.8h2.4l1.4 3.4-1.7 1.3a11 11 0 0 0 5.2 5.2l1.3-1.7 3.4 1.4v2.4a2 2 0 0 1-2.2 2A15.6 15.6 0 0 1 4.2 6a2 2 0 0 1 2-2.2z" />
    </svg>
);

export const IconWhatsApp = ({ size = 18, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M20.2 11.7a8.2 8.2 0 0 1-12.2 7.2L3.8 20.2l1.3-4.1A8.2 8.2 0 1 1 20.2 11.7z" />
        <path d="M9 8.6c.3 1 .9 2 1.7 2.8.8.8 1.8 1.4 2.8 1.7l.9-1.1 1.9.9v1.2c-1.6.6-3.3.2-4.7-.9a8.4 8.4 0 0 1-2.6-2.6c-1-1.4-1.4-3.1-.8-4.7h1.2z" />
    </svg>
);

export const IconEdit = ({ size = 18, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z" />
        <path d="M14.5 5.5l3 3" />
    </svg>
);

export const IconTrash = ({ size = 18, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M4.5 6.5h15" />
        <path d="M9.5 6.5V4.8c0-.7.6-1.3 1.3-1.3h2.4c.7 0 1.3.6 1.3 1.3v1.7" />
        <path d="M6.5 6.5l.9 12.1c.05.8.7 1.4 1.5 1.4h6.2c.8 0 1.45-.6 1.5-1.4l.9-12.1" />
        <path d="M10.5 10.5v6M13.5 10.5v6" />
    </svg>
);

export const IconBack = ({ size = 20, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M9 6l6 6-6 6" />
    </svg>
);

export const IconSync = ({ size = 18, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3L4 14.6" />
        <path d="M4.5 12a7.5 7.5 0 0 1 12.8-5.3L20 9.4" />
        <path d="M4 9.5v5h5" />
        <path d="M20 14.5v-5h-5" />
    </svg>
);

export const IconCheck = ({ size = 16, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
);

export const IconClose = ({ size = 18, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M6 6l12 12M18 6L6 18" />
    </svg>
);

export const IconChevron = ({ size = 16, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M9 6l6 6-6 6" />
    </svg>
);

export const IconStar = ({ size = 16, filled = false, className }: IconProps & { filled?: boolean }) => (
    <svg {...base(size)} className={className} fill={filled ? 'currentColor' : 'none'}>
        <path d="M12 4.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.9l5.4-.8z" />
    </svg>
);

export const IconCloud = ({ size = 18, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M7.5 18.5h9a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.7-1.2A3.9 3.9 0 0 0 7.5 18.5z" />
    </svg>
);

export const IconBuilding = ({ size = 18, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <path d="M5 20.5V5.5A1.5 1.5 0 0 1 6.5 4h7A1.5 1.5 0 0 1 15 5.5v15" />
        <path d="M15 9.5h3.5A1.5 1.5 0 0 1 20 11v9.5" />
        <path d="M3.5 20.5h17" />
        <path d="M8 8h4M8 11.5h4M8 15h4" />
    </svg>
);

export const IconLock = ({ size = 18, className }: IconProps) => (
    <svg {...base(size)} className={className}>
        <rect x="5" y="10.5" width="14" height="10" rx="3" />
        <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </svg>
);
