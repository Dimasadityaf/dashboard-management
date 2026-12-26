export const projectQueries = {
  getAll: "SELECT * FROM projects ORDER BY created_at DESC",

  getMetrics: `
    SELECT
      (SELECT COUNT(*) FROM projects WHERE status = 'aktif') AS activeProjects,
      (SELECT COUNT(*) FROM tasks WHERE status != 'done') AS openTasks,
      (SELECT COALESCE(SUM(amount), 0)
       FROM transactions
       WHERE type = 'pengeluaran'
         AND strftime('%Y-%m', date) = strftime('%Y-%m', 'now')) AS expenseThisMonth,
      (SELECT COALESCE(SUM(amount), 0)
       FROM transactions
       WHERE type = 'pemasukan'
         AND strftime('%Y-%m', date) = strftime('%Y-%m', 'now')) AS incomeThisMonth
  `,

  getProjectsSummary: `
    SELECT
      p.id,
      p.name,
      p.description,
      p.start_date,
      p.deadline,
      p.status,
      p.total_budget,
      p.color,
      COALESCE((
        SELECT ROUND(100.0 * SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) / COUNT(*))
        FROM tasks WHERE project_id = p.id
      ), 0) AS progress,
      COALESCE((
        SELECT SUM(amount) FROM transactions
        WHERE project_id = p.id AND type = 'pengeluaran'
      ), 0) AS budget_used,
      COALESCE((SELECT COUNT(*) FROM tasks WHERE project_id = p.id), 0) AS task_total,
      COALESCE((SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND status = 'done'), 0) AS task_done
    FROM projects p
    ORDER BY CASE p.status WHEN 'aktif' THEN 0 ELSE 1 END, p.deadline ASC
  `,

  insert: `
    INSERT INTO projects (id, name, description, start_date, deadline, status, total_budget, color)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
  `,

  update: `
    UPDATE projects
    SET name = $1, description = $2, start_date = $3, deadline = $4, status = $5,
        total_budget = $6, color = $7, updated_at = datetime('now')
    WHERE id = $8
  `,

  deleteTasks: "UPDATE tasks SET project_id = NULL WHERE project_id = $1",
  deleteTransactions: "UPDATE transactions SET project_id = NULL WHERE project_id = $1",
  delete: "DELETE FROM projects WHERE id = $1",

  exportAll: `
    SELECT id, name, description, start_date AS startDate, deadline, status,
           COALESCE(total_budget, 0) AS totalBudget, COALESCE(color, '') AS color,
           created_at AS createdAt, updated_at AS updatedAt
    FROM projects
  `,
};
