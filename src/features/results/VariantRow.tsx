interface VariantRowProps {
    variant: {
        id: number;
        chromosome: string;
        position: number;
        ref_allele: string;
        alt_allele: string;
        gene_symbol?: string;
        effect_type?: string;
        alpha_missense_score?: number;
        classification?: string;
    };
    onClick?: () => void;
}

export function VariantRow({ variant, onClick }: VariantRowProps) {
    const getClassificationColor = (classification?: string) => {
        switch (classification) {
            case 'pathogenic': return '#ef4444';
            case 'likely_pathogenic': return '#f59e0b';
            case 'benign': return '#10b981';
            default: return 'var(--color-text-dim)';
        }
    };

    const formatScore = (score?: number) => {
        if (score === undefined || score === null) return '–';
        return score.toFixed(3);
    };

    return (
        <div
            className="variant-row"
            onClick={onClick}
            style={{
                display: 'grid',
                gridTemplateColumns: '100px 1fr 100px 100px 120px',
                gap: 16,
                padding: '12px 16px',
                borderBottom: '1px solid var(--color-border)',
                cursor: onClick ? 'pointer' : 'default',
                transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--color-bg-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
            <div style={{ fontFamily: 'monospace', fontSize: 13 }}>
                {variant.chromosome}:{variant.position}
            </div>
            <div>
                <span style={{ fontWeight: 600 }}>{variant.gene_symbol || '–'}</span>
                <span style={{ color: 'var(--color-text-dim)', marginLeft: 8, fontSize: 13 }}>
                    {variant.ref_allele} → {variant.alt_allele}
                </span>
            </div>
            <div style={{ fontSize: 13 }}>
                {variant.effect_type || '–'}
            </div>
            <div style={{ fontFamily: 'monospace' }}>
                {formatScore(variant.alpha_missense_score)}
            </div>
            <div>
                <span style={{
                    padding: '4px 8px',
                    borderRadius: 4,
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    background: `${getClassificationColor(variant.classification)}20`,
                    color: getClassificationColor(variant.classification),
                }}>
                    {variant.classification || 'Unknown'}
                </span>
            </div>
        </div>
    );
}
