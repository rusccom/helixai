import postgres from 'postgres';

interface Env {
    DATABASE_URL: string;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    const id = context.params.id as string;

    try {
        const [variant] = await sql`
            SELECT v.*, s.name as sequence_name, s.project_id
            FROM variants v
            LEFT JOIN sequences s ON v.sequence_id = s.id
            WHERE v.id = ${id}
        `;
        await sql.end();

        if (!variant) {
            return Response.json({ error: 'Variant not found' }, { status: 404 });
        }

        return Response.json({ variant });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};
