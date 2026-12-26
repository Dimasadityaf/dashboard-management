import { format } from "date-fns";
import { Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { createTransaction, deleteTransaction, updateTransaction } from "@/api/db";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import type { TransactionInput, TransactionWithProject } from "@/features/dashboard/types";
import { Badge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { DataFeedback } from "@/shared/components/DataFeedback";
import {
  inputClass,
  labelClass,
  pageContainerClass,
  selectClass,
} from "@/shared/components/formStyles";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/shared/constants/categories";
import { formatDate, MAX_DATE } from "@/shared/utils/dateHelpers";
import { formatRupiah } from "@/shared/utils/formatRupiah";

function emptyForm(): TransactionInput {
  return {
    date: format(new Date(), "yyyy-MM-dd"),
    description: "",
    amount: 0,
    type: "pengeluaran",
    category: EXPENSE_CATEGORIES[0],
    notes: "",
    projectId: null,
  };
}

export default function FinancePage() {
  const transactions = useDashboardStore((state) => state.transactions);
  const projects = useDashboardStore((state) => state.projectsSummary);
  const metrics = useDashboardStore((state) => state.metrics);
  const fetchAll = useDashboardStore((state) => state.fetchAll);
  const showToast = useUIStore((state) => state.showToast);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TransactionInput>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const categories = form.type === "pemasukan" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm());
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (transaction: TransactionWithProject) => {
    setEditingId(transaction.id);
    setForm({
      date: transaction.date,
      description: transaction.description,
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category,
      notes: transaction.notes ?? "",
      projectId: transaction.projectId,
    });
    setError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm());
    setError(null);
  };

  const handleTypeChange = (type: TransactionInput["type"]) => {
    const nextCategories: readonly string[] =
      type === "pemasukan" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm({
      ...form,
      type,
      category: nextCategories.includes(form.category) ? form.category : nextCategories[0],
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.description.trim() || !form.date || !form.category) {
      setError("Tanggal, deskripsi, dan kategori wajib diisi.");
      return;
    }
    if (form.amount <= 0 || Number.isNaN(form.amount)) {
      setError("Jumlah harus lebih dari nol.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const input: TransactionInput = { ...form, description: form.description.trim() };
      if (editingId) {
        await updateTransaction(editingId, input);
      } else {
        await createTransaction(input);
      }
      await fetchAll();
      showToast(editingId ? "Transaksi diperbarui." : "Transaksi ditambahkan.");
      closeForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaksi gagal disimpan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (transaction: TransactionWithProject) => {
    if (!window.confirm(`Hapus transaksi "${transaction.description}"?`)) return;
    try {
      await deleteTransaction(transaction.id);
      await fetchAll();
      showToast("Transaksi dihapus.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Transaksi gagal dihapus.", "error");
    }
  };

  const income = metrics?.incomeThisMonth ?? 0;
  const expense = metrics?.expenseThisMonth ?? 0;

  return (
    <div className={pageContainerClass}>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-[34px] text-fg-primary">Keuangan</h1>
          <p className="text-sm leading-5 text-fg-secondary">
            Catat pemasukan dan pengeluaran, terhubung ke proyek.
          </p>
        </div>
        <Button size="sm" onClick={openNew} className="gap-1.5">
          <Plus size={15} aria-hidden="true" />
          Transaksi baru
        </Button>
      </header>

      <DataFeedback hasData={transactions.length > 0 || projects.length > 0} />

      <section className="grid gap-4 md:grid-cols-3">
        <Card variant="default" padding="none" className="p-4">
          <p className="text-[13px] text-fg-secondary">Pemasukan bulan ini</p>
          <p className="mt-1 text-xl font-semibold text-status-success">{formatRupiah(income)}</p>
        </Card>
        <Card variant="default" padding="none" className="p-4">
          <p className="text-[13px] text-fg-secondary">Pengeluaran bulan ini</p>
          <p className="mt-1 text-xl font-semibold text-status-danger">{formatRupiah(expense)}</p>
        </Card>
        <Card variant="default" padding="none" className="p-4">
          <p className="text-[13px] text-fg-secondary">Sisa bulan ini</p>
          <p className="mt-1 text-xl font-semibold text-fg-primary">
            {formatRupiah(income - expense)}
          </p>
        </Card>
      </section>

      {formOpen && (
        <Card variant="default" padding="none" className="p-5">
          <h2 className="mb-4 text-lg font-semibold text-fg-primary">
            {editingId ? "Ubah transaksi" : "Transaksi baru"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="tx-date">
                  Tanggal
                </label>
                <input
                  id="tx-date"
                  type="date"
                  max={MAX_DATE}
                  className={inputClass}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="tx-description">
                  Deskripsi
                </label>
                <input
                  id="tx-description"
                  className={inputClass}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Misalnya pembayaran proyek freelance"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="tx-type">
                  Jenis
                </label>
                <select
                  id="tx-type"
                  className={selectClass}
                  value={form.type}
                  onChange={(e) => handleTypeChange(e.target.value as TransactionInput["type"])}
                >
                  <option value="pengeluaran">Pengeluaran</option>
                  <option value="pemasukan">Pemasukan</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="tx-amount">
                  Jumlah (Rp)
                </label>
                <input
                  id="tx-amount"
                  type="number"
                  min={0}
                  className={inputClass}
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="tx-category">
                  Kategori
                </label>
                <select
                  id="tx-category"
                  className={selectClass}
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="tx-project">
                  Proyek (opsional)
                </label>
                <select
                  id="tx-project"
                  className={selectClass}
                  value={form.projectId ?? ""}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value || null })}
                >
                  <option value="">Tanpa proyek</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass} htmlFor="tx-notes">
                Catatan
              </label>
              <input
                id="tx-notes"
                className={inputClass}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Boleh dikosongkan"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-status-danger">
                {error}
              </p>
            )}
            <div className="flex items-center gap-2">
              <Button type="submit" size="sm" loading={saving}>
                {editingId ? "Simpan perubahan" : "Tambah transaksi"}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={closeForm}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {transactions.length === 0 ? (
        <Card
          variant="default"
          padding="none"
          className="py-12 text-center text-sm text-fg-secondary"
        >
          Belum ada transaksi. Tekan "Transaksi baru" untuk menambahkan.
        </Card>
      ) : (
        <Card variant="default" padding="none" className="overflow-hidden">
          <ul className="divide-y divide-bg-elevated">
            {transactions.map((transaction) => (
              <li
                key={transaction.id}
                className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm"
              >
                <span className="w-24 shrink-0 text-fg-secondary">
                  {formatDate(transaction.date)}
                </span>
                <div className="min-w-[160px] flex-1">
                  <p className="font-medium text-fg-primary">{transaction.description}</p>
                  <p className="text-[13px] text-fg-secondary">
                    {transaction.category}
                    {transaction.projectName ? `, ${transaction.projectName}` : ""}
                  </p>
                </div>
                <Badge variant={transaction.type === "pemasukan" ? "income" : "expense"} size="sm">
                  {transaction.type === "pemasukan" ? "Pemasukan" : "Pengeluaran"}
                </Badge>
                <span
                  className={`w-32 shrink-0 text-right font-semibold ${
                    transaction.type === "pemasukan" ? "text-status-success" : "text-status-danger"
                  }`}
                >
                  {transaction.type === "pemasukan" ? "+" : "-"}
                  {formatRupiah(transaction.amount)}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(transaction)}>
                    Ubah
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(transaction)}>
                    Hapus
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
