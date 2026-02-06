import postgres from 'postgres';

interface Env {
    DATABASE_URL: string;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    const projectId = context.params.id as string;

    try {
        const [project] = await sql`SELECT * FROM projects WHERE id = ${projectId}`;
        if (!project) {
            await sql.end();
            return Response.json({ error: 'Project not found' }, { status: 404 });
        }

        const [stats] = await sql`
            SELECT 
                COUNT(DISTINCT v.id) as total_variants,
                COUNT(DISTINCT CASE WHEN v.classification = 'pathogenic' THEN v.id END) as pathogenic_count,
                COUNT(DISTINCT CASE WHEN v.effect_type = 'missense' THEN v.id END) as missense_count,
                COUNT(DISTINCT CASE WHEN v.effect_type = 'splice' THEN v.id END) as splice_count,
                COUNT(DISTINCT v.gene_symbol) as affected_genes
            FROM sequences s
            LEFT JOIN variants v ON v.sequence_id = s.id
            WHERE s.project_id = ${projectId}
        `;

        const topVariants = await sql`
            SELECT v.id, v.chromosome, v.position, v.ref_allele, v.alt_allele,
                   v.gene_symbol, v.effect_type, v.alpha_missense_score, v.classification
            FROM variants v
            JOIN sequences s ON v.sequence_id = s.id
            WHERE s.project_id = ${projectId}
            ORDER BY v.alpha_missense_score DESC NULLS LAST
            LIMIT 10
        `;

        const effectDistribution = await sql`
            SELECT v.effect_type, COUNT(*) as count
            FROM variants v
            JOIN sequences s ON v.sequence_id = s.id
            WHERE s.project_id = ${projectId} AND v.effect_type IS NOT NULL
            GROUP BY v.effect_type
            ORDER BY count DESC
        `;

        await sql.end();

        return Response.json({
            project,
            stats: {
                total_variants: Number(stats?.total_variants ?? 0),
                pathogenic_count: Number(stats?.pathogenic_count ?? 0),
                missense_count: Number(stats?.missense_count ?? 0),
                splice_count: Number(stats?.splice_count ?? 0),
                affected_genes: Number(stats?.affected_genes ?? 0),
            },
            top_variants: topVariants,
            effect_distribution: effectDistribution,
        });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};
