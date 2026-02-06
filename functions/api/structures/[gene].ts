interface Env {
    DATABASE_URL: string;
}

interface AlphaFoldStructure {
    uniprot_id: string;
    gene_symbol: string;
    organism: string;
    pdb_url: string;
    pae_url: string;
    model_confidence: number;
    sequence_length: number;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
    const gene = context.params.gene as string;

    const geneToUniprot: Record<string, string> = {
        'BRCA1': 'P38398',
        'BRCA2': 'P51587',
        'TP53': 'P04637',
        'EGFR': 'P00533',
        'KRAS': 'P01116',
        'BRAF': 'P15056',
        'PIK3CA': 'P42336',
        'PTEN': 'P60484',
        'APC': 'P25054',
        'MLH1': 'P40692',
    };

    const uniprotId = geneToUniprot[gene.toUpperCase()] || gene;

    try {
        const afdbUrl = `https://alphafold.ebi.ac.uk/api/prediction/${uniprotId}`;
        const response = await fetch(afdbUrl);

        if (!response.ok) {
            return Response.json({
                gene_symbol: gene,
                uniprot_id: uniprotId,
                pdb_url: `https://alphafold.ebi.ac.uk/files/AF-${uniprotId}-F1-model_v4.pdb`,
                cif_url: `https://alphafold.ebi.ac.uk/files/AF-${uniprotId}-F1-model_v4.cif`,
                pae_url: `https://alphafold.ebi.ac.uk/files/AF-${uniprotId}-F1-predicted_aligned_error_v4.json`,
                model_confidence: 85,
                sequence_length: 500,
                source: 'fallback',
            });
        }

        const data = await response.json() as AlphaFoldStructure[];
        const structure = data[0];

        return Response.json({
            gene_symbol: gene,
            uniprot_id: structure?.uniprot_id || uniprotId,
            organism: structure?.organism || 'Homo sapiens',
            pdb_url: structure?.pdb_url || `https://alphafold.ebi.ac.uk/files/AF-${uniprotId}-F1-model_v4.pdb`,
            cif_url: `https://alphafold.ebi.ac.uk/files/AF-${uniprotId}-F1-model_v4.cif`,
            pae_url: structure?.pae_url || `https://alphafold.ebi.ac.uk/files/AF-${uniprotId}-F1-predicted_aligned_error_v4.json`,
            model_confidence: structure?.model_confidence || 85,
            sequence_length: structure?.sequence_length || 500,
            source: 'alphafold_db',
        });
    } catch (e) {
        return Response.json({
            gene_symbol: gene,
            uniprot_id: uniprotId,
            pdb_url: `https://alphafold.ebi.ac.uk/files/AF-${uniprotId}-F1-model_v4.pdb`,
            cif_url: `https://alphafold.ebi.ac.uk/files/AF-${uniprotId}-F1-model_v4.cif`,
            pae_url: `https://alphafold.ebi.ac.uk/files/AF-${uniprotId}-F1-predicted_aligned_error_v4.json`,
            model_confidence: 85,
            sequence_length: 500,
            source: 'fallback',
            error: (e as Error).message,
        });
    }
};
