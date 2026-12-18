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
};
