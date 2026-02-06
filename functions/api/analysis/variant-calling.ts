import postgres from 'postgres';

interface Env {
    HYPERDRIVE: Hyperdrive;
    GOOGLE_API_KEY: string;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.HYPERDRIVE.connectionString);
    try {
        const body = await context.request.json() as { sequence_id: number; project_id: number };
        const [job] = await sql`
      INSERT INTO analysis_jobs (project_id, job_type, status, input_data)
      VALUES (${body.project_id}, 'variant_calling', 'pending', ${JSON.stringify({ sequence_id: body.sequence_id })})
      RETURNING id, job_type, status, created_at
    `;
        // TODO: Trigger DeepVariant analysis via external API or worker queue
        // For now, simulate job creation
        return Response.json({
            job,
            message: 'Variant calling job queued',
        }, { status: 201 });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};
