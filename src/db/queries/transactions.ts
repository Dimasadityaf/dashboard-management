export const transactionQueries = {
  getCashflowData: `
    WITH RECURSIVE months(month_start) AS (
      SELECT date('now', 'start of month', '-5 months')
      UNION ALL
      SELECT date(month_start, '+1 month')
      FROM months
      WHERE month_start < date('now', 'start of month')
    )
    SELECT
      strftime('%Y-%m', m.month_start) AS month,
      COALESCE(SUM(CASE WHEN tr.type = 'pemasukan' THEN tr.amount END), 0) AS income,
      COALESCE(SUM(CASE WHEN tr.type = 'pengeluaran' THEN tr.amount END), 0) AS expense
    FROM months m
    LEFT JOIN transactions tr
      ON strftime('%Y-%m', tr.date) = strftime('%Y-%m', m.month_start)
    GROUP BY m.month_start
    ORDER BY m.month_start ASC
  `,

  getAll: `
    SELECT
      tr.id,
      tr.date,
      tr.description,
      tr.amount,
      tr.type,
      tr.category,
      tr.notes,
      tr.project_id,
      p.name AS project_name
    FROM transactions tr
    LEFT JOIN projects p ON p.id = tr.project_id
    ORDER BY tr.date DESC, tr.created_at DESC
  `,

  insert: `
    INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
  `,

  update: `
    UPDATE transactions
    SET date = $1, description = $2, amount = $3, type = $4, category = $5,
        notes = $6, project_id = $7
    WHERE id = $8
  `,

  delete: "DELETE FROM transactions WHERE id = $1",

  exportAll: `
    SELECT id, date, description, amount, type, category, notes, project_id AS projectId,
           created_at AS createdAt
    FROM transactions
  `,
};
