export const taskQueries = {
  getAll: "SELECT * FROM tasks ORDER BY created_at DESC",

  getOpenCount: "SELECT COUNT(*) AS count FROM tasks WHERE status != 'done'",
};
