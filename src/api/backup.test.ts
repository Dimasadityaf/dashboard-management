import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { serializeBackup } from "@/features/settings/backupFormat";
import { openBackup, restoreBackup, saveBackup } from "./backup";
import * as api from "./db";

const { invoke, select } = vi.hoisted(() => ({ invoke: vi.fn(), select: vi.fn() }));
vi.mock("@tauri-apps/api/core", () => ({ invoke }));
vi.mock("@/db/connection", () => ({ getDb: async () => ({ select }) }));

const empty = { projects: [], tasks: [], transactions: [] };

describe("backup in web mode", () => {
  let saved: { name: string; blob: Blob }[];

  beforeEach(() => {
    localStorage.clear();
    saved = [];
    let blob = new Blob();
    URL.createObjectURL = vi.fn((value: Blob) => {
      blob = value;
      return "blob:test";
    }) as typeof URL.createObjectURL;
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      saved.push({ name: this.download, blob });
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it("saves a file that restores the same data, and can go back", async () => {
    expect(await saveBackup()).toMatch(/^flowspace-\d{4}-\d{2}-\d{2}\.json$/);
    expect(JSON.parse(await saved[0].blob.text()).data.transactions).toHaveLength(36);

    const { previous, copy } = await restoreBackup(empty);
    expect(await api.getTasks()).toHaveLength(0);
    expect(await api.getProjectsSummary()).toHaveLength(0);
    expect(saved[1].name).toBe(copy);

    await restoreBackup(previous);
    expect(await api.getProjectsSummary()).toHaveLength(4);
    expect(await api.getTasks()).toHaveLength(15);
    expect(await api.getTransactions()).toHaveLength(36);
  });

  it("keeps the current data when the browser refuses to store the backup", async () => {
    await api.getTasks();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("penuh");
    });
    await expect(restoreBackup(empty)).rejects.toThrow("penuh");
    expect(await api.getTasks()).toHaveLength(15);
    expect(saved).toHaveLength(0);
  });

  it("keeps a copy in the browser even if the download never happens", async () => {
    await restoreBackup(empty);
    const copy = localStorage.getItem("flowspace-web-db-v1-sebelum-pulihkan");
    expect(JSON.parse(copy ?? "{}").transactions).toHaveLength(36);
  });

  it("refuses a file with damaged characters", async () => {
    vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(function (
      this: HTMLInputElement,
    ) {
      const file = new File([new Uint8Array([0x7b, 0xe9, 0xff, 0x7d])], "rusak.json");
      Object.defineProperty(this, "files", { value: [file] });
      this.dispatchEvent(new Event("change"));
    });
    await expect(openBackup()).rejects.toThrow("Isinya rusak");
  });
});

describe("backup in the desktop app", () => {
  beforeEach(() => {
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
    invoke.mockReset();
    select.mockReset().mockResolvedValue([]);
  });

  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
  });

  it("sends the current data along with the backup to restore", async () => {
    invoke.mockResolvedValue("C:\\data\\sebelum-pulihkan.json");
    const result = await restoreBackup(empty);

    const [command, args] = invoke.mock.calls[0];
    expect(command).toBe("restore_backup");
    expect(args.data).toEqual(empty);
    expect(args.currentName).toMatch(/^sebelum-pulihkan-\d{4}-\d{2}-\d{2}-\d{6}\.json$/);
    expect(JSON.parse(args.currentContents)).toMatchObject({ app: "flowspace", data: empty });
    expect(result).toEqual({ previous: empty, copy: "C:\\data\\sebelum-pulihkan.json" });
  });

  it("does not write a backup that could not be restored", async () => {
    select.mockResolvedValue([{ id: "p1", name: null }]);
    await expect(saveBackup()).rejects.toThrow('Proyek ke-1, bagian "nama"');
    expect(invoke).not.toHaveBeenCalled();
  });

  it("passes on cancellation and turns command failures into errors", async () => {
    invoke.mockResolvedValueOnce(null);
    expect(await saveBackup()).toBeNull();
    invoke.mockResolvedValueOnce({ name: "a.json", contents: serializeBackup(empty) });
    expect((await openBackup())?.name).toBe("a.json");
    invoke.mockRejectedValueOnce("File gagal dibaca");
    await expect(openBackup()).rejects.toThrow("File gagal dibaca");
  });
});
