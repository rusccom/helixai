import { useState } from 'react';
import { ProteinViewer } from './ProteinViewer';

const POPULAR_GENES = [
    { symbol: 'BRCA1', name: 'Breast cancer type 1' },
    { symbol: 'BRCA2', name: 'Breast cancer type 2' },
    { symbol: 'TP53', name: 'Tumor protein p53' },
    { symbol: 'EGFR', name: 'Epidermal growth factor receptor' },
    { symbol: 'KRAS', name: 'KRAS proto-oncogene' },
    { symbol: 'BRAF', name: 'B-Raf proto-oncogene' },
];

export function ProteinPage() {
    const [gene, setGene] = useState('BRCA1');
    const [inputGene, setInputGene] = useState('BRCA1');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setGene(inputGene.toUpperCase());
    };

    return (
        <div className="animate-in">
            <header className="page-header">
                <h1 className="page-title">3D Protein Structure</h1>
                <p className="page-subtitle">AlphaFold predicted structures with confidence visualization</p>
            </header>

            {/* Gene Search */}
            <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <input
                        type="text"
                        className="form-input"
                        value={inputGene}
                        onChange={e => setInputGene(e.target.value)}
                        placeholder="Enter gene symbol (e.g., BRCA1)"
                        style={{ flex: 1, maxWidth: 300 }}
                    />
                    <button type="submit" className="btn btn-primary">
                        Load Structure
                    </button>
                </div>
            </form>

            {/* Quick Access */}
            <div style={{ marginBottom: 24 }}>
                <span style={{ color: 'var(--color-text-dim)', fontSize: 13, marginRight: 12 }}>
                    Popular genes:
                </span>
                <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
                    {POPULAR_GENES.map(g => (
                        <button
                            key={g.symbol}
                            className={`btn ${gene === g.symbol ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => {
                                setInputGene(g.symbol);
                                setGene(g.symbol);
                            }}
                            style={{ padding: '6px 12px', fontSize: 12 }}
                            title={g.name}
                        >
                            {g.symbol}
                        </button>
                    ))}
                </div>
            </div>

            <ProteinViewer gene={gene} />
        </div>
    );
}
