interface InsightCardProps {
    icon: string;
    label: string;
    value: string | number;
    trend?: 'up' | 'down' | 'neutral';
    color?: 'primary' | 'success' | 'warning' | 'danger';
}

export function InsightCard({ icon, label, value, trend, color = 'primary' }: InsightCardProps) {
    const colorMap = {
        primary: 'var(--color-primary)',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
    };

    return (
        <div className="card insight-card" style={{
            borderLeft: `3px solid ${colorMap[color]}`,
            padding: '20px',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 28 }}>{icon}</span>
                <div>
                    <div style={{ color: 'var(--color-text-dim)', fontSize: 12, marginBottom: 4 }}>
                        {label}
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                        {value}
                        {trend && (
                            <span style={{
                                fontSize: 14,
                                color: trend === 'up' ? '#10b981' : trend === 'down' ? '#ef4444' : 'var(--color-text-dim)'
                            }}>
                                {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '–'}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
