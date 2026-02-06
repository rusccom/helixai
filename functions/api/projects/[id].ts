import postgres from 'postgres';

interface Env {
    DATABASE_URL: string;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    const id = context.params.id as string;
    try {
        const [project] = await sql`SELECT * FROM projects WHERE id = ${id}`;
        await sql.end();
        if (!project) {
            return Response.json({ error: 'Project not found' }, { status: 404 });
        }
        return Response.json({ project });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};

export const onRequestPut: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    const id = context.params.id as string;
    try {
        const body = await context.request.json() as { name?: string; description?: string };
        const name = body.name ?? null;
        const description = body.description ?? null;
        const [project] = await sql`
            UPDATE projects
            SET name = COALESCE(${name}, name),
                description = COALESCE(${description}, description),
                updated_at = NOW()
            WHERE id = ${id}
            RETURNING *
        `;
        await sql.end();
        if (!project) {
            return Response.json({ error: 'Project not found' }, { status: 404 });
        }
        return Response.json({ project });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    const id = context.params.id as string;
    try {
        const result = await sql`DELETE FROM projects WHERE id = ${id}`;
        await sql.end();
        if (result.count === 0) {
            return Response.json({ error: 'Project not found' }, { status: 404 });
        }
        return Response.json({ deleted: true });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};
