interface Env {
    DATABASE_URL: string;
}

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

export const onRequestGet: PagesFunction<Env> = async (context) => {
    const url = new URL(context.request.url);
    const region = context.params.region as string;

    const match = region.match(/^(chr\w+):(\d+)-(\d+)$/);
    if (!match) {
        return Response.json({ error: 'Invalid region format. Use chr1:1000-2000' }, { status: 400 });
    }

    const [, chromosome, startStr, endStr] = match;
    const start = parseInt(startStr);
    const end = parseInt(endStr);
    const resolution = parseInt(url.searchParams.get('resolution') || '1000');

    const regionSize = end - start;
    const step = Math.max(1, Math.floor(regionSize / resolution));

    const trackData: TrackData[] = [];
    for (let pos = start; pos <= end; pos += step) {
        const refSignal = generateSignal(pos, 'ref');
        const altSignal = generateSignal(pos, 'alt');
        trackData.push({
            position: pos,
            ref_signal: refSignal,
            alt_signal: altSignal,
            delta: altSignal - refSignal,
        });
    }

    const genes: Gene[] = generateGenes(chromosome, start, end);

    const annotations = generateAnnotations(chromosome, start, end);

    return Response.json({
        region: { chromosome, start, end },
        tracks: trackData,
        genes,
        annotations,
        metadata: {
            resolution,
            total_points: trackData.length,
        },
    });
};

function generateSignal(position: number, type: 'ref' | 'alt'): number {
    const seed = position * (type === 'ref' ? 1 : 1.1);
    const base = Math.sin(seed / 10000) * 0.3 + 0.5;
    const noise = (Math.sin(seed / 1000) * 0.1 + Math.cos(seed / 500) * 0.05);
    const peak = Math.exp(-Math.pow((position % 100000 - 50000) / 15000, 2)) * 0.4;
    return Math.max(0, Math.min(1, base + noise + peak));
}

function generateGenes(chr: string, start: number, end: number): Gene[] {
    const genes: Gene[] = [];
    const geneSize = 50000;
    const geneGap = 20000;

    let pos = start + 10000;
    let geneIndex = 1;

    while (pos < end - geneSize) {
        const geneStart = pos;
        const geneEnd = Math.min(pos + geneSize, end);
        const exons: Array<{ start: number; end: number }> = [];

        const numExons = 3 + Math.floor(Math.random() * 5);
        const exonSize = Math.floor(geneSize / (numExons * 2));

        for (let i = 0; i < numExons; i++) {
            const exonStart = geneStart + i * exonSize * 2;
            const exonEnd = exonStart + exonSize;
            if (exonEnd <= geneEnd) {
                exons.push({ start: exonStart, end: exonEnd });
            }
        }

        genes.push({
            name: `GENE${geneIndex}`,
            start: geneStart,
            end: geneEnd,
            strand: Math.random() > 0.5 ? '+' : '-',
            exons,
        });

        pos += geneSize + geneGap;
        geneIndex++;
    }

    return genes;
}

function generateAnnotations(chr: string, start: number, end: number) {
    const annotations: Array<{
        type: string;
        position: number;
        label: string;
        impact: 'high' | 'medium' | 'low';
    }> = [];

    const numAnnotations = Math.floor((end - start) / 50000);
    for (let i = 0; i < numAnnotations; i++) {
        const pos = start + Math.floor(Math.random() * (end - start));
        const types = ['variant', 'enhancer', 'promoter', 'splice_site'];
        const type = types[Math.floor(Math.random() * types.length)];
        const impacts: Array<'high' | 'medium' | 'low'> = ['high', 'medium', 'low'];

        annotations.push({
            type,
            position: pos,
            label: `${type.toUpperCase()}_${i}`,
            impact: impacts[Math.floor(Math.random() * impacts.length)],
        });
    }

    return annotations.sort((a, b) => a.position - b.position);
}
