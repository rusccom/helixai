import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { InsightCard } from './InsightCard';
import { VariantRow } from './VariantRow';

interface ProjectResults {
    project: { id: number; name: string; description?: string };
    stats: {
        total_variants: number;
        pathogenic_count: number;
        missense_count: number;
        splice_count: number;
        affected_genes: number;
    };
    top_variants: Array<{
        id: number;
        chromosome: string;
        position: number;
        ref_allele: string;
        alt_allele: string;
        gene_symbol?: string;
        effect_type?: string;
        alpha_missense_score?: number;
        classification?: string;
    }>;
    effect_distribution: Array<{ effect_type: string; count: number }>;
}

export function ResultsPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const [data, setData] = useState<ProjectResults | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!projectId) return;

        fetch(`/api/results/${projectId}`)
            .then(res => res.json())
            .then((result: ProjectResults) => {
                setData(result);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [projectId]);

    if (loading) {
        return (
            <div className="animate-in" style={{ textAlign: 'center', paddingTop: 100 }}>
                <div className="animate-pulse">Loading results...</div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="animate-in" style={{ textAlign: 'center', paddingTop: 100 }}>
                <div style={{ color: 'var(--color-danger)' }}>
                    {error || 'Failed to load results'}
                </div>
            </div>
        );
    }

    return (
        <div className="animate-in">
            <header className="page-header">
                <h1 className="page-title">{data.project.name}</h1>
                <p className="page-subtitle">Analysis Results & Variant Insights</p>
            </header>

            {/* Insight Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 16,
                marginBottom: 32
            }}>
                <InsightCard
                    icon="🧬"
                    label="Total Variants"
                    value={data.stats.total_variants}
                    color="primary"
                />
                <InsightCard
                    icon="⚠️"
                    label="Pathogenic"
                    value={data.stats.pathogenic_count}
                    color="danger"
                />
                <InsightCard
                    icon="🔀"
                    label="Missense"
                    value={data.stats.missense_count}
                    color="warning"
                />
                <InsightCard
                    icon="✂️"
                    label="Splice Variants"
                    value={data.stats.splice_count}
                    color="primary"
                />
                <InsightCard
                    icon="🎯"
                    label="Affected Genes"
                    value={data.stats.affected_genes}
                    color="success"
                />
            </div>

            {/* Top Findings */}
            <div className="card">
                <h2 style={{ marginBottom: 16, fontSize: 18 }}>Top Findings</h2>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '100px 1fr 100px 100px 120px',
                    gap: 16,
                    padding: '8px 16px',
                    fontSize: 12,
                    color: 'var(--color-text-dim)',
                    borderBottom: '1px solid var(--color-border)',
                    fontWeight: 600,
                }}>
                    <div>Position</div>
                    <div>Gene / Variant</div>
                    <div>Effect</div>
                    <div>Score</div>
                    <div>Classification</div>
                </div>

                {data.top_variants.length > 0 ? (
                    data.top_variants.map(variant => (
                        <VariantRow key={variant.id} variant={variant} />
                    ))
                ) : (
                    <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-dim)' }}>
                        No variants found. Run an analysis to see results.
                    </div>
                )}
            </div>

            {/* Effect Distribution */}
            {data.effect_distribution.length > 0 && (
                <div className="card" style={{ marginTop: 24 }}>
                    <h2 style={{ marginBottom: 16, fontSize: 18 }}>Effect Distribution</h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {data.effect_distribution.map(item => (
                            <div
                                key={item.effect_type}
                                style={{
                                    padding: '8px 16px',
                                    background: 'var(--color-bg)',
                                    borderRadius: 'var(--radius-sm)',
                                    fontSize: 13,
                                }}
                            >
                                <span style={{ fontWeight: 600 }}>{item.effect_type}</span>
                                <span style={{ marginLeft: 8, color: 'var(--color-text-dim)' }}>
                                    {item.count}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
