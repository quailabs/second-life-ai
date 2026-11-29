export function serializeSimulation(row: Record<string, unknown>) {
  return {
    ...row,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt,
  };
}

export function serializeSimulations(rows: Record<string, unknown>[]) {
  return rows.map(serializeSimulation);
}

export function serializeScenario(row: Record<string, unknown>) {
  return {
    ...row,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt,
  };
}
