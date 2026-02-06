import postgres from 'postgres';

interface Env {
    DATABASE_URL: string;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    const url = new URL(context.request.url);
    const projectId = url.searchParams.get('project_id');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    try {
        let variants;
        if (projectId) {
            variants = await sql`
                SELECT v.*, s.name as sequence_name
                FROM variants v
                LEFT JOIN sequences s ON v.sequence_id = s.id
                WHERE s.project_id = ${projectId}
                ORDER BY v.alpha_missense_score DESC NULLS LAST
                LIMIT ${limit} OFFSET ${offset}
            `;
        } else {
            variants = await sql`
                SELECT * FROM variants
                ORDER BY alpha_missense_score DESC NULLS LAST
                LIMIT ${limit} OFFSET ${offset}
            `;
        }
        await sql.end();
        return Response.json({ variants });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    try {
        const body = await context.request.json() as {
            sequence_id: number;
            chromosome: string;
            position: number;
            ref_allele: string;
            alt_allele: string;
            variant_type?: string;
            gene_symbol?: string;
            effect_type?: string;
            alpha_missense_score?: number;
        };

        const [variant] = await sql`
            INSERT INTO variants (
                sequence_id, chromosome, position, ref_allele, alt_allele,
                variant_type, gene_symbol, effect_type, alpha_missense_score
            ) VALUES (
                ${body.sequence_id}, ${body.chromosome}, ${body.position},
                ${body.ref_allele}, ${body.alt_allele}, ${body.variant_type || 'snv'},
                ${body.gene_symbol || null}, ${body.effect_type || null},
                ${body.alpha_missense_score || null}
            )
            RETURNING *
        `;
        await sql.end();
        return Response.json({ variant }, { status: 201 });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};
