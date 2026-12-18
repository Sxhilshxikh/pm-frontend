export function matches(row, query, data) {
  const name = data.projects.find((p) => p.id === row.projectId)?.name;
  return [...Object.values(row), name].join(' ').toLowerCase().includes(query.trim().toLowerCase());
}
