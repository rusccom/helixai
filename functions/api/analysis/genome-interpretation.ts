import postgres from 'postgres';

interface Env {
    HYPERDRIVE: Hyperdrive;
    GOOGLE_API_KEY: string;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.HYPERDRIVE.connectionString);
    try {
        const body = await context.request.json() as { sequence_id: number; project_id: number; region?: string };
        const [job] = await sql`
      INSERT INTO analysis_jobs (project_id, job_type, status, input_data)
      VALUES (${body.project_id}, 'genome_interpretation', 'pending', ${JSON.stringify({ sequence_id: body.sequence_id, region: body.region })})
      RETURNING id, job_type, status, created_at
    `;
        // TODO: Call AlphaGenome API for non-coding DNA analysis
        return Response.json({
            job,
            message: 'Genome interpretation job queued (AlphaGenome)',
        }, { status: 201 });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};
