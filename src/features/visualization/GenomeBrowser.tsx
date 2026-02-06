import { useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';

interface TrackData {
    position: number;
    ref_signal: number;
    alt_signal: number;
    delta: number;
}

interface Gene {
    name: string;
    start: number;
    end: number;
    strand: '+' | '-';
    exons: Array<{ start: number; end: number }>;
}

interface Annotation {
    type: string;
    position: number;
    label: string;
    impact: 'high' | 'medium' | 'low';
}

interface GenomeBrowserProps {
    region?: string;
    onRegionChange?: (region: string) => void;
}

export function GenomeBrowser({ region = 'chr1:1000000-2000000', onRegionChange }: GenomeBrowserProps) {
    const [tracks, setTracks] = useState<TrackData[]>([]);
    const [genes, setGenes] = useState<Gene[]>([]);
    const [annotations, setAnnotations] = useState<Annotation[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentRegion, setCurrentRegion] = useState(region);

    useEffect(() => {
        setLoading(true);
        fetch(`/api/tracks/${currentRegion}?resolution=500`)
            .then(res => res.json())
            .then(data => {
                setTracks(data.tracks || []);
                setGenes(data.genes || []);
                setAnnotations(data.annotations || []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [currentRegion]);

    const handleZoom = (direction: 'in' | 'out') => {
        const match = currentRegion.match(/^(chr\w+):(\d+)-(\d+)$/);
        if (!match) return;

        const [, chr, startStr, endStr] = match;
        const start = parseInt(startStr);
        const end = parseInt(endStr);
        const center = (start + end) / 2;
        const size = end - start;
        const newSize = direction === 'in' ? size / 2 : size * 2;
        const newStart = Math.max(0, Math.floor(center - newSize / 2));
        const newEnd = Math.floor(center + newSize / 2);
        const newRegion = `${chr}:${newStart}-${newEnd}`;
        setCurrentRegion(newRegion);
        onRegionChange?.(newRegion);
    };

    const signalChartOption = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross' },
            formatter: (params: { data: number[]; seriesName: string }[]) => {
                if (!params.length) return '';
                const pos = params[0].data[0];
                return params.map(p => `${p.seriesName}: ${p.data[1].toFixed(3)}`).join('<br/>') +
                    `<br/>Position: ${pos.toLocaleString()}`;
            },
        },
        legend: {
            data: ['REF Signal', 'ALT Signal'],
            top: 10,
            textStyle: { color: '#a0a0a0' },
        },
        grid: { left: 60, right: 40, top: 50, bottom: 60 },
        xAxis: {
            type: 'value',
            name: 'Position',
            nameLocation: 'middle',
            nameGap: 30,
            axisLabel: {
                formatter: (v: number) => `${(v / 1000000).toFixed(2)}M`,
                color: '#a0a0a0',
            },
            splitLine: { lineStyle: { color: '#333' } },
        },
        yAxis: {
            type: 'value',
            name: 'Signal',
            min: 0,
            max: 1,
            axisLabel: { color: '#a0a0a0' },
            splitLine: { lineStyle: { color: '#333' } },
        },
        series: [
            {
                name: 'REF Signal',
                type: 'line',
                smooth: true,
                symbol: 'none',
                lineStyle: { color: '#6b7280', width: 1.5 },
                data: tracks.map(t => [t.position, t.ref_signal]),
            },
            {
                name: 'ALT Signal',
                type: 'line',
                smooth: true,
                symbol: 'none',
                lineStyle: { color: '#8b5cf6', width: 2 },
                areaStyle: { color: 'rgba(139, 92, 246, 0.1)' },
                data: tracks.map(t => [t.position, t.alt_signal]),
            },
        ],
    };

    const deltaChartOption = {
        tooltip: {
            trigger: 'axis',
            formatter: (params: { data: number[] }[]) => {
                if (!params.length) return '';
                const [pos, delta] = params[0].data;
                return `Δ: ${delta.toFixed(3)}<br/>Position: ${pos.toLocaleString()}`;
            },
        },
        grid: { left: 60, right: 40, top: 20, bottom: 40 },
        xAxis: {
            type: 'value',
            show: false,
        },
        yAxis: {
            type: 'value',
            name: 'Δ (ALT-REF)',
            min: -0.5,
            max: 0.5,
            axisLabel: { color: '#a0a0a0' },
            splitLine: { lineStyle: { color: '#333' } },
        },
        series: [
            {
                type: 'bar',
                barWidth: 2,
                data: tracks.map(t => ({
                    value: [t.position, t.delta],
                    itemStyle: { color: t.delta > 0 ? '#10b981' : '#ef4444' },
                })),
            },
        ],
    };

    if (loading) {
        return (
            <div className="card" style={{ padding: 40, textAlign: 'center' }}>
                <div className="animate-pulse">Loading genome data...</div>
            </div>
        );
    }

    return (
        <div className="genome-browser">
            {/* Controls */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
            }}>
                <div style={{ fontFamily: 'monospace', fontSize: 14, color: 'var(--color-text-dim)' }}>
                    {currentRegion}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary" onClick={() => handleZoom('out')}>
                        − Zoom Out
                    </button>
                    <button className="btn btn-secondary" onClick={() => handleZoom('in')}>
                        + Zoom In
                    </button>
                </div>
            </div>

            {/* Signal Chart */}
            <div className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ marginBottom: 8, fontSize: 14, color: 'var(--color-text-dim)' }}>
                    Expression Signal: REF vs ALT
                </h3>
                <ReactECharts option={signalChartOption} style={{ height: 250 }} />
            </div>

            {/* Delta Chart */}
            <div className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ marginBottom: 8, fontSize: 14, color: 'var(--color-text-dim)' }}>
                    Signal Difference (Δ)
                </h3>
                <ReactECharts option={deltaChartOption} style={{ height: 120 }} />
            </div>

            {/* Gene Track */}
            <div className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ marginBottom: 12, fontSize: 14, color: 'var(--color-text-dim)' }}>
                    Gene Track
                </h3>
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 8,
                    padding: '8px 0',
                }}>
                    {genes.map(gene => (
                        <div
                            key={gene.name}
                            style={{
                                padding: '6px 12px',
                                background: 'var(--color-bg)',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: 12,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                            }}
                        >
                            <span style={{ color: gene.strand === '+' ? '#10b981' : '#f59e0b' }}>
                                {gene.strand}
                            </span>
                            <span style={{ fontWeight: 600 }}>{gene.name}</span>
                            <span style={{ color: 'var(--color-text-dim)' }}>
                                ({gene.exons.length} exons)
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Annotations */}
            {annotations.length > 0 && (
                <div className="card">
                    <h3 style={{ marginBottom: 12, fontSize: 14, color: 'var(--color-text-dim)' }}>
                        Annotations ({annotations.length})
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {annotations.slice(0, 10).map((ann, i) => (
                            <div
                                key={i}
                                style={{
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    fontSize: 11,
                                    background: ann.impact === 'high' ? 'rgba(239,68,68,0.2)' :
                                        ann.impact === 'medium' ? 'rgba(245,158,11,0.2)' :
                                            'rgba(107,114,128,0.2)',
                                    color: ann.impact === 'high' ? '#ef4444' :
                                        ann.impact === 'medium' ? '#f59e0b' : '#6b7280',
                                }}
                            >
                                {ann.type}: {ann.label}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
