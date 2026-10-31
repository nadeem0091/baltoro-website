import type { Payload } from 'payload'

type DrizzleKitAdapter = {
  requireDrizzleKit: () => {
    pushSchema: (
      schema: unknown,
      drizzle: unknown,
      schemaFilters?: string[],
    ) => Promise<{ statementsToExecute: string[] }>
  }
  schema: unknown
  drizzle: unknown
  schemaName?: string
}

/**
 * The SQL statements Drizzle would run to make the database match the code.
 * Only computes them (never applies), so it is safe on any database.
 */
export async function schemaDifferences(payload: Payload): Promise<string[]> {
  const adapter = payload.db as unknown as DrizzleKitAdapter
  const { pushSchema } = adapter.requireDrizzleKit()
  const { statementsToExecute } = await pushSchema(
    adapter.schema,
    adapter.drizzle,
    adapter.schemaName ? [adapter.schemaName] : undefined,
  )
  // Drizzle re-reports every numeric column default on each run (it compares 10 with '10'),
  // even when the database already has it; those are noise, not differences
  return statementsToExecute.filter((s) => !/^ALTER TABLE "[^"]+" ALTER COLUMN "[^"]+" SET DEFAULT -?[\d.]+;?$/.test(s.trim()))
}
