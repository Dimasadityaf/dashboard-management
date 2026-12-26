export const taskQueries = {
  getAll: `
    SELECT
      t.id,
      t.title,
      t.description,
      t.status,
      t.priority,
      t.deadline,
      t.project_id,
      p.name AS project_name
    FROM tasks t
    LEFT JOIN projects p ON p.id = t.project_id
    ORDER BY
      CASE WHEN t.status = 'done' THEN 1 ELSE 0 END,
      CASE WHEN t.deadline IS NULL THEN 1 ELSE 0 END,
      t.deadline ASC,
      t.created_at DESC
  `,

  getOpenCount: "SELECT COUNT(*) AS count FROM tasks WHERE status != 'done'",

  insert: `
    INSERT INTO tasks (id, title, description, status, priority, deadline, project_id)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
  `,

  update: `
    UPDATE tasks
    SET title = $1, description = $2, status = $3, priority = $4, deadline = $5,
        project_id = $6, updated_at = datetime('now')
    WHERE id = $7
  `,

  delete: "DELETE FROM tasks WHERE id = $1",

  exportAll: `
    SELECT id, title, description, status, priority, deadline, project_id AS projectId,
           created_at AS createdAt, updated_at AS updatedAt
    FROM tasks
  `,
};
