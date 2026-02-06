import postgres from 'postgres';

interface Env {
    DATABASE_URL: string;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
    const sql = postgres(context.env.DATABASE_URL, { ssl: 'require' });
    try {
        const formData = await context.request.formData();
        const file = formData.get('file') as File | null;
        const projectId = formData.get('project_id') as string | null;
        if (!file) {
            return Response.json({ error: 'No file provided' }, { status: 400 });
        }
        const content = await file.text();
        const sequenceType = detectSequenceType(content);
        const [sequence] = await sql`
            INSERT INTO sequences (project_id, name, sequence_type, file_size, metadata)
            VALUES (${projectId || null}, ${file.name}, ${sequenceType}, ${file.size}, ${JSON.stringify({ lines: content.split('\n').length })})
            RETURNING id, name, sequence_type, created_at
        `;
        await sql.end();
        return Response.json({
            sequence,
            message: 'Sequence uploaded successfully',
        }, { status: 201 });
    } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 500 });
    }
};

function detectSequenceType(content: string): string {
    const firstLine = content.split('\n')[0] || '';
    if (firstLine.startsWith('>')) return 'dna';
    if (firstLine.startsWith('@')) return 'dna';
    return 'unknown';
}
