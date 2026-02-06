interface Env {
    DATABASE_URL: string;
}

export const onRequest: PagesFunction<Env> = async () => {
    return Response.json({
        status: 'ok',
        service: 'HelixAI API',
        timestamp: new Date().toISOString(),
    });
};
