import { describe, expect, it } from "vitest";
import { type BackupData, parseBackup, serializeBackup } from "./backupFormat";

const data: BackupData = {
  projects: [
    {
      id: "p1",
      name: "Toko 'Batik' \"Sari\"",
      description: null,
      startDate: "2026-12-01",
      deadline: "2026-12-31",
      status: "aktif",
      totalBudget: 18000000,
      color: "#FF6B35",
      createdAt: "2026-12-01 08:00:00",
      updatedAt: "2026-12-01 08:00:00",
    },
  ],
  tasks: [
    {
      id: "t1",
      title: "Kirim invoice",
      description: "Baris satu\nbaris dua",
      status: "in-progress",
      priority: "tinggi",
      deadline: null,
      projectId: "p1",
      createdAt: "2026-12-01 08:00:00",
      updatedAt: "2026-12-02 08:00:00",
    },
  ],
  transactions: [
    {
      id: "x1",
      date: "2026-12-05",
      description: "Termin 1",
      amount: 7500000,
      type: "pemasukan",
      category: "Freelance",
      notes: null,
      projectId: "p1",
      createdAt: "2026-12-05 08:00:00",
    },
  ],
};

/** Cadangan sah yang satu bagiannya diubah. */
function altered(change: (file: ReturnType<typeof JSON.parse>) => void): string {
  const file = JSON.parse(serializeBackup(data));
  change(file);
  return JSON.stringify(file);
}

describe("backup format", () => {
  it("returns exactly the data that was saved", () => {
    const createdAt = new Date("2026-12-26T10:00:00.000Z");
    expect(parseBackup(serializeBackup(data, createdAt))).toEqual({
      createdAt: "2026-12-26T10:00:00.000Z",
      data,
    });
  });

  it("accepts an empty database and a file saved with a BOM", () => {
    const empty = { projects: [], tasks: [], transactions: [] };
    expect(parseBackup(`\uFEFF${serializeBackup(empty)}`).data).toEqual(empty);
  });

  it("rejects files that are not usable backups", () => {
    expect(() => parseBackup(serializeBackup(data).slice(0, 200))).toThrow("tidak bisa dibaca");
    expect(() => parseBackup("[]")).toThrow("bukan cadangan FlowSpace");
    expect(() => parseBackup('{"app":"lain","version":1,"data":{}}')).toThrow(
      "bukan cadangan FlowSpace",
    );
    expect(() => parseBackup(altered((file) => (file.version = 2)))).toThrow("lebih baru");
    expect(() => parseBackup(altered((file) => (file.version = "1")))).toThrow("tidak dikenali");
    expect(() => parseBackup(altered((file) => delete file.data.tasks))).toThrow("daftar tugas");
  });

  it("names the row and field that is wrong", () => {
    const cases: [(file: ReturnType<typeof JSON.parse>) => void, string][] = [
      [(file) => (file.data.projects[0].status = "arsip"), 'bagian "status"'],
      [(file) => (file.data.projects[0].deadline = "2026-02-31"), 'bagian "tenggat"'],
      [(file) => (file.data.tasks[0].title = 5), 'Tugas ke-1, bagian "judul"'],
      [(file) => (file.data.tasks[0] = null), 'Tugas ke-1, bagian "isi"'],
      [(file) => (file.data.projects[0].totalBudget = -1), 'bagian "anggaran"'],
      ...["7", 0, -5, 0.5].map(
        (amount): [(file: ReturnType<typeof JSON.parse>) => void, string] => [
          (file) => (file.data.transactions[0].amount = amount),
          'Transaksi "Termin 1", bagian "jumlah"',
        ],
      ),
      [
        (file) => file.data.transactions.push(file.data.transactions[0]),
        'Transaksi "Termin 1" memakai id yang sama',
      ],
    ];
    for (const [change, message] of cases) {
      expect(() => parseBackup(altered(change))).toThrow(message);
    }
  });

  it("accepts a mistyped year that the app itself has stored", () => {
    const file = altered((backup) => (backup.data.transactions[0].date = "20026-12-26"));
    expect(parseBackup(file).data.transactions[0].date).toBe("20026-12-26");
    expect(() =>
      parseBackup(altered((backup) => (backup.data.transactions[0].date = "20026-02-30"))),
    ).toThrow('bagian "tanggal"');
  });

  it("unlinks rows whose project is not in the backup", () => {
    const parsed = parseBackup(altered((file) => (file.data.projects = [])));
    expect(parsed.data.tasks[0].projectId).toBeNull();
    expect(parsed.data.transactions[0].projectId).toBeNull();
  });
});
