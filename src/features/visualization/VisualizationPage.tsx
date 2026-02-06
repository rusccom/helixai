import { useState } from 'react';
import { GenomeBrowser } from './GenomeBrowser';

export function VisualizationPage() {
    const [region, setRegion] = useState('chr1:1000000-2000000');
    const [inputRegion, setInputRegion] = useState(region);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setRegion(inputRegion);
    };

    return (
        <div className="animate-in">
            <header className="page-header">
                <h1 className="page-title">Genome Browser</h1>
                <p className="page-subtitle">Interactive visualization of genomic signals</p>
            </header>

            {/* Region Input */}
            <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                    <input
                        type="text"
                        className="form-input"
                        value={inputRegion}
                        onChange={e => setInputRegion(e.target.value)}
                        placeholder="chr1:1000000-2000000"
                        style={{ flex: 1, maxWidth: 300 }}
                    />
                    <button type="submit" className="btn btn-primary">
                        Load Region
                    </button>
                </div>
            </form>

            <GenomeBrowser
                region={region}
                onRegionChange={setRegion}
            />
        </div>
    );
}
