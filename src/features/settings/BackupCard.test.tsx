import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as backupApi from "@/api/backup";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import { BackupCard } from "./BackupCard";
import { serializeBackup } from "./backupFormat";

vi.mock("@/api/backup", () => ({
  saveBackup: vi.fn(),
  openBackup: vi.fn(),
  restoreBackup: vi.fn(),
}));

const api = vi.mocked(backupApi);
const fetchAll = vi.fn().mockResolvedValue(undefined);
const backupData = { projects: [], tasks: [], transactions: [] };
const previous = { projects: [], tasks: [], transactions: [] };

const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("BackupCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUIStore.setState({ lastBackupAt: null, toast: null });
    useDashboardStore.setState({ fetchAll });
    render(<BackupCard />);
  });

  afterEach(cleanup);

  it("remembers the date only when a file was really saved", async () => {
    api.saveBackup.mockResolvedValueOnce(null);
    click("Buat cadangan");
    await waitFor(() => expect(screen.getByText("Buat cadangan")).toBeEnabled());
    expect(screen.getByText("Belum pernah membuat cadangan.")).toBeInTheDocument();

    api.saveBackup.mockResolvedValueOnce("D:\\flowspace.json");
    click("Buat cadangan");
    expect(await screen.findByText(/^Cadangan terakhir:/)).toBeInTheDocument();
  });

  it("restores only after confirmation and can be undone", async () => {
    api.openBackup.mockResolvedValue({
      name: "flowspace.json",
      contents: serializeBackup(backupData, new Date("2026-12-26T10:00:00")),
    });
    api.restoreBackup.mockResolvedValue({ previous, copy: "C:\\data\\lama.json" });

    click("Pulihkan dari file");
    expect(await screen.findByText(/isi flowspace\.json/)).toBeInTheDocument();
    expect(screen.getByText("Isi cadangan 26 Des 2026:")).toBeInTheDocument();
    click("Batal");
    expect(screen.queryByText(/isi flowspace\.json/)).not.toBeInTheDocument();
    expect(api.restoreBackup).not.toHaveBeenCalled();

    click("Pulihkan dari file");
    await screen.findByText(/isi flowspace\.json/);
    click("Ganti data");
    expect(await screen.findByText(/C:\\data\\lama\.json/)).toBeInTheDocument();
    expect(api.restoreBackup).toHaveBeenLastCalledWith(backupData);
    expect(fetchAll).toHaveBeenCalledTimes(1);

    await waitFor(() => expect(screen.getByText("Urungkan pemulihan")).toBeEnabled());
    click("Urungkan pemulihan");
    await waitFor(() => expect(fetchAll).toHaveBeenCalledTimes(2));
    expect(api.restoreBackup.mock.calls[1][0]).toBe(previous);
  });

  it("keeps the undo button until another restore succeeds", async () => {
    api.openBackup
      .mockResolvedValueOnce({ name: "a.json", contents: serializeBackup(backupData) })
      .mockResolvedValueOnce({ name: "b.json", contents: "rusak" });
    api.restoreBackup.mockResolvedValue({ previous, copy: "lama.json" });
    click("Pulihkan dari file");
    fireEvent.click(await screen.findByText("Ganti data"));
    await screen.findByText("Urungkan pemulihan");
    await waitFor(() => expect(screen.getByText("Pulihkan dari file")).toBeEnabled());

    click("Pulihkan dari file");
    await screen.findByRole("alert");
    expect(screen.getByText("Urungkan pemulihan")).toBeInTheDocument();
  });

  it("explains why a file cannot be used and offers no restore", async () => {
    api.openBackup.mockResolvedValue({ name: "foto.json", contents: "bukan json" });
    click("Pulihkan dari file");
    expect(await screen.findByRole("alert")).toHaveTextContent("File tidak bisa dibaca");
    expect(screen.queryByText("Ganti data")).not.toBeInTheDocument();
  });
});
