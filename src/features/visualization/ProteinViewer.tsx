import { useEffect, useRef, useState } from 'react';

interface ProteinViewerProps {
    gene?: string;
    uniprotId?: string;
    highlightPosition?: number;
}

interface StructureData {
    gene_symbol: string;
    uniprot_id: string;
    pdb_url: string;
    cif_url: string;
    pae_url: string;
    model_confidence: number;
    sequence_length: number;
}

export function ProteinViewer({ gene = 'BRCA1', highlightPosition }: ProteinViewerProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [structure, setStructure] = useState<StructureData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [viewerLoaded, setViewerLoaded] = useState(false);

    useEffect(() => {
        fetch(`/api/structures/${gene}`)
            .then(res => res.json())
            .then((data: StructureData) => {
                setStructure(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [gene]);

    useEffect(() => {
        if (!structure || !containerRef.current) return;

        const loadMolstar = async () => {
            try {
                const script = document.createElement('script');
                script.src = 'https://www.ebi.ac.uk/pdbe/pdb-component-library/js/pdbe-molstar-plugin-3.1.3.js';
                script.async = true;

                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = 'https://www.ebi.ac.uk/pdbe/pdb-component-library/css/pdbe-molstar-3.1.3.css';

                document.head.appendChild(link);

                script.onload = () => {
                    if ((window as { PDBeMolstarPlugin?: unknown }).PDBeMolstarPlugin && containerRef.current) {
                        const PDBeMolstar = (window as {
                            PDBeMolstarPlugin: new () => {
                                render: (el: HTMLElement, options: Record<string, unknown>) => void;
                            }
                        }).PDBeMolstarPlugin;
                        const viewerInstance = new PDBeMolstar();

                        viewerInstance.render(containerRef.current, {
                            customData: {
                                url: structure.cif_url,
                                format: 'cif',
                            },
                            alphafoldView: true,
                            bgColor: { r: 15, g: 15, b: 20 },
                            hideControls: false,
                            sequencePanel: true,
                            landscape: true,
                            reactive: true,
                        });

                        setViewerLoaded(true);
                    }
                };

                document.body.appendChild(script);
            } catch (e) {
                setError('Failed to load 3D viewer');
            }
        };

        loadMolstar();
    }, [structure]);

    if (loading) {
        return (
            <div className="card" style={{ padding: 60, textAlign: 'center' }}>
                <div className="animate-pulse">Loading protein structure...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="card" style={{ padding: 40, textAlign: 'center' }}>
                <div style={{ color: 'var(--color-danger)' }}>{error}</div>
            </div>
        );
    }

    return (
        <div className="protein-viewer">
            {/* Info Panel */}
            <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: 18 }}>{structure?.gene_symbol}</h3>
                        <span style={{ color: 'var(--color-text-dim)', fontSize: 13 }}>
                            UniProt: {structure?.uniprot_id} | {structure?.sequence_length} residues
                        </span>
                    </div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <div style={{
                            padding: '6px 12px',
                            background: 'rgba(16, 185, 129, 0.2)',
                            color: '#10b981',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: 12,
                            fontWeight: 600,
                        }}>
                            Confidence: {structure?.model_confidence}%
                        </div>
                        <a
                            href={structure?.pdb_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary"
                            style={{ fontSize: 12 }}
                        >
                            Download PDB
                        </a>
                    </div>
                </div>
            </div>

            {/* 3D Viewer */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div
                    ref={containerRef}
                    style={{
                        width: '100%',
                        height: 500,
                        background: '#0f0f14',
                    }}
                />
                {!viewerLoaded && (
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        color: 'var(--color-text-dim)',
                    }}>
                        Initializing 3D viewer...
                    </div>
                )}
            </div>

            {/* Color Legend */}
            <div className="card" style={{ marginTop: 16 }}>
                <h4 style={{ marginBottom: 12, fontSize: 14, color: 'var(--color-text-dim)' }}>
                    AlphaFold Confidence (pLDDT)
                </h4>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 16, height: 16, background: '#0053d6', borderRadius: 4 }} />
                        <span style={{ fontSize: 13 }}>Very high (pLDDT &gt; 90)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 16, height: 16, background: '#65cbf3', borderRadius: 4 }} />
                        <span style={{ fontSize: 13 }}>Confident (70-90)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 16, height: 16, background: '#ffdb13', borderRadius: 4 }} />
                        <span style={{ fontSize: 13 }}>Low (50-70)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 16, height: 16, background: '#ff7d45', borderRadius: 4 }} />
                        <span style={{ fontSize: 13 }}>Very low (&lt; 50)</span>
                    </div>
                </div>
            </div>

            {/* Highlight info */}
            {highlightPosition && (
                <div className="card" style={{ marginTop: 16 }}>
                    <div style={{
                        padding: '12px 16px',
                        background: 'rgba(139, 92, 246, 0.1)',
                        borderRadius: 'var(--radius-sm)',
                        borderLeft: '3px solid var(--color-primary)',
                    }}>
                        <strong>Mutation at position {highlightPosition}</strong>
                        <p style={{ margin: '8px 0 0', color: 'var(--color-text-dim)', fontSize: 13 }}>
                            The highlighted residue shows the location of the variant on the protein structure.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
