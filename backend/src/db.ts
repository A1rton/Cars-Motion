import mysql from 'mysql2';
import type { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';

type Connection = Pool | PoolConnection;

function queries(connection: Connection) {
  return {
    async query(sql: string, values: unknown[] = []) {
      const ordered: unknown[] = [];
      const statement = sql.replace(/\$(\d+)/g, (_, index: string) => {
        ordered.push(values[Number(index) - 1]);
        return '?';
      });
      const [result, fields] = await connection.execute<RowDataPacket[] | ResultSetHeader>(
        statement, ordered as Parameters<Connection['execute']>[1],
      );
      if (!Array.isArray(result)) return { rows: [], rowCount: result.affectedRows };
      for (const field of fields) {
        const boolean = field.type === mysql.Types.TINY && field.columnLength === 1;
        const json = field.name === 'specifications' || field.name === 'changes';
        if (!boolean && !json) continue;
        for (const row of result) {
          const value = row[field.name];
          if (value !== null) row[field.name] = boolean ? Boolean(value) : typeof value === 'string' ? JSON.parse(value) : value;
        }
      }
      return { rows: result, rowCount: result.length };
    },
  };
}

export type Transaction = ReturnType<typeof queries>;

export function database(url: string) {
  const rawPool = mysql.createPool({
    uri: url, connectionLimit: 10, connectTimeout: 5000, timezone: 'Z', charset: 'utf8mb4',
  });
  rawPool.on('connection', connection => {
    const closeOnError = (error: Error | null) => { if (error) connection.destroy(); };
    connection.query("SET SESSION time_zone='+00:00'", closeOnError);
    connection.query('SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED', closeOnError);
  });
  const pool = rawPool.promise();
  return { ...queries(pool), pool, end: () => pool.end() };
}

export type Database = ReturnType<typeof database>;

export async function transaction<T>(db: Database, work: (client: Transaction) => Promise<T>): Promise<T> {
  const connection = await db.pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(queries(connection));
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function migrate(db: Database) {
  const connection = await db.pool.getConnection();
  const client = queries(connection);
  let lock: string | undefined;
  try {
    const name = (await client.query('SELECT DATABASE() AS db_name')).rows[0].db_name;
    if (!name) throw new Error('Indicá el nombre de la base MySQL en DATABASE_URL.');
    const key = 'carsmotion-migrate-' + createHash('sha256').update(name).digest('hex').slice(0, 32);
    if ((await client.query('SELECT GET_LOCK($1,30) AS acquired', [key])).rows[0].acquired !== 1) {
      throw new Error('Otra migración está usando esta base.');
    }
    lock = key;
    await connection.query('CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(255) PRIMARY KEY, checksum CHAR(64) NOT NULL) ENGINE=InnoDB');
    const directory = new URL('../migrations/', import.meta.url);
    for (const filename of (await readdir(directory)).filter(name => name.endsWith('.sql')).sort()) {
      const sql = (await readFile(new URL(filename, directory), 'utf8')).replace(/\r\n/g, '\n');
      const checksum = createHash('sha256').update(sql).digest('hex');
      const existing = await client.query('SELECT checksum FROM schema_migrations WHERE name=$1', [filename]);
      if (existing.rowCount) {
        if (existing.rows[0].checksum !== checksum) throw new Error(`Migración modificada después de aplicarse: ${filename}`);
        continue;
      }
      // Statements in these bundled migrations use one terminating semicolon per line.
      // MySQL commits DDL implicitly. The initial migration is safe to re-run.
      for (const statement of sql.split(/;\s*(?:\n|$)/).map(part => part.trim()).filter(Boolean)) {
        await connection.query(statement);
      }
      await client.query('INSERT INTO schema_migrations VALUES ($1,$2)', [filename, checksum]);
    }
  } finally {
    try {
      if (lock) await client.query('SELECT RELEASE_LOCK($1)', [lock]);
    } finally {
      connection.release();
    }
  }
}

export async function audit(client: Transaction, actor: string | null, action: string, id: string, changes: unknown = {}) {
  await client.query('INSERT INTO audit_log (actor_id,action,entity_id,changes) VALUES ($1,$2,$3,$4)', [actor, action, id, JSON.stringify(changes)]);
}
