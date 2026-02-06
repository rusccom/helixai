import postgres from 'postgres';

export function createDbConnection(connectionString: string) {
    return postgres(connectionString, {
        ssl: 'require',
        max: 10,
        idle_timeout: 20,
        connect_timeout: 30,
    });
}

export type DbClient = ReturnType<typeof createDbConnection>;
