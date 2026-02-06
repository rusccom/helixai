import postgres from 'postgres';

interface Env {
    DATABASE_URL: string;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    try {
        const [[projectCount], [sequenceCount], [variantCount], [runningJobs]] = await Promise.all([
            sql`SELECT COUNT(*) as count FROM projects`,
            sql`SELECT COUNT(*) as count FROM sequences`,
            sql`SELECT COUNT(*) as count FROM variants`,
            sql`SELECT COUNT(*) as count FROM analysis_jobs WHERE status IN ('pending', 'running')`,
        ]);
        await sql.end();
        return Response.json({
            projects: Number(projectCount?.count ?? 0),
            sequences: Number(sequenceCount?.count ?? 0),
            variants: Number(variantCount?.count ?? 0),
            jobs_running: Number(runningJobs?.count ?? 0),
        });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};
