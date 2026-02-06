import postgres from 'postgres';

interface Env {
    DATABASE_URL: string;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    try {
        const projects = await sql`
            SELECT id, name, description, created_at
            FROM projects
            ORDER BY created_at DESC
            LIMIT 50
        `;
        await sql.end();
        return Response.json({ projects });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    try {
        const body = await context.request.json() as { name: string; description?: string; user_id?: number };
        const [project] = await sql`
            INSERT INTO projects (name, description, user_id)
            VALUES (${body.name}, ${body.description || null}, ${body.user_id || null})
            RETURNING id, name, description, created_at
        `;
        await sql.end();
        return Response.json({ project }, { status: 201 });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};
