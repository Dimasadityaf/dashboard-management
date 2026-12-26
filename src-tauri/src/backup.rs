use rfd::AsyncFileDialog;
use serde::{Deserialize, Serialize};
use sqlx::SqlitePool;
use std::{
    fs::{self, File},
    io::Write,
    path::{Path, PathBuf},
};
use tauri::{AppHandle, Manager, State, WebviewWindow};
use tauri_plugin_sql::{DbInstances, DbPool};

pub const DB_URL: &str = "sqlite:flowspace.db";

/// Subfolder folder data aplikasi untuk salinan otomatis sebelum pemulihan.
const SAFETY_DIR: &str = "cadangan";

/// Nominal memakai `f64` supaya "Urungkan" bisa mengembalikan nilai apa pun yang sudah tersimpan;
/// aturan bilangan bulat untuk file cadangan diperiksa di `parseBackup`.
#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Project {
    id: String,
    name: String,
    description: Option<String>,
    start_date: String,
    deadline: String,
    status: String,
    total_budget: f64,
    color: String,
    created_at: String,
    updated_at: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Task {
    id: String,
    title: String,
    description: Option<String>,
    status: String,
    priority: String,
    deadline: Option<String>,
    project_id: Option<String>,
    created_at: String,
    updated_at: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Transaction {
    id: String,
    date: String,
    description: String,
    amount: f64,
    #[serde(rename = "type")]
    kind: String,
    category: String,
    notes: Option<String>,
    project_id: Option<String>,
    created_at: String,
}

#[derive(Deserialize)]
pub struct BackupData {
    projects: Vec<Project>,
    tasks: Vec<Task>,
    transactions: Vec<Transaction>,
}

#[derive(Serialize)]
pub struct OpenedBackup {
    name: String,
    contents: String,
}

fn dialog(window: &WebviewWindow, title: &str) -> AsyncFileDialog {
    AsyncFileDialog::new()
        .set_parent(window)
        .set_title(title)
        .add_filter("Cadangan FlowSpace", &["json"])
}

/// Menulis ke file sementara lalu mengganti namanya, supaya cadangan lama di lokasi yang sama
/// tidak rusak bila penulisan gagal di tengah jalan.
fn write_file(path: &Path, contents: &str) -> std::io::Result<()> {
    let mut temporary = path.as_os_str().to_owned();
    temporary.push(".tmp");
    let result = File::create(&temporary)
        .and_then(|mut file| {
            file.write_all(contents.as_bytes())?;
            file.sync_all()
        })
        .and_then(|()| fs::rename(&temporary, path));
    if result.is_err() {
        let _ = fs::remove_file(&temporary);
    }
    result
}

/// Menolak file yang hurufnya rusak, bukan menggantinya diam-diam dengan tanda tanya.
fn decode_text(bytes: Vec<u8>) -> Result<String, String> {
    String::from_utf8(bytes).map_err(|_| {
        "File tidak bisa dibaca. Isinya rusak atau bukan cadangan FlowSpace.".to_string()
    })
}

/// Lokasi salinan, selalu di dalam `directory` walaupun `name` berisi folder lain.
fn copy_path(directory: &Path, name: &str) -> Option<PathBuf> {
    Path::new(name).file_name().map(|name| directory.join(name))
}

/// Mengganti seluruh isi tabel dalam satu transaksi: semuanya berhasil, atau tidak ada yang berubah.
async fn replace_all(pool: &SqlitePool, data: &BackupData) -> Result<(), sqlx::Error> {
    let mut tx = pool.begin().await?;

    for statement in [
        "DELETE FROM transactions",
        "DELETE FROM tasks",
        "DELETE FROM projects",
    ] {
        sqlx::query(statement).execute(&mut *tx).await?;
    }
    for row in &data.projects {
        sqlx::query(
            "INSERT INTO projects (id, name, description, start_date, deadline, status, total_budget, color, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        )
        .bind(&row.id)
        .bind(&row.name)
        .bind(&row.description)
        .bind(&row.start_date)
        .bind(&row.deadline)
        .bind(&row.status)
        .bind(row.total_budget)
        .bind(&row.color)
        .bind(&row.created_at)
        .bind(&row.updated_at)
        .execute(&mut *tx)
        .await?;
    }
    for row in &data.tasks {
        sqlx::query(
            "INSERT INTO tasks (id, title, description, status, priority, deadline, project_id, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        )
        .bind(&row.id)
        .bind(&row.title)
        .bind(&row.description)
        .bind(&row.status)
        .bind(&row.priority)
        .bind(&row.deadline)
        .bind(&row.project_id)
        .bind(&row.created_at)
        .bind(&row.updated_at)
        .execute(&mut *tx)
        .await?;
    }
    for row in &data.transactions {
        sqlx::query(
            "INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        )
        .bind(&row.id)
        .bind(&row.date)
        .bind(&row.description)
        .bind(row.amount)
        .bind(&row.kind)
        .bind(&row.category)
        .bind(&row.notes)
        .bind(&row.project_id)
        .bind(&row.created_at)
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await
}

/// Membuka dialog simpan. Mengembalikan lokasi file, atau `None` bila dibatalkan.
#[tauri::command]
pub async fn save_backup(
    window: WebviewWindow,
    file_name: String,
    contents: String,
) -> Result<Option<String>, String> {
    let Some(file) = dialog(&window, "Simpan cadangan FlowSpace")
        .set_file_name(file_name)
        .save_file()
        .await
    else {
        return Ok(None);
    };
    write_file(file.path(), &contents)
        .map_err(|error| format!("Cadangan gagal disimpan: {error}"))?;
    Ok(Some(file.path().display().to_string()))
}

/// Membuka dialog pilih file. Mengembalikan isi file, atau `None` bila dibatalkan.
#[tauri::command]
pub async fn open_backup(window: WebviewWindow) -> Result<Option<OpenedBackup>, String> {
    let Some(file) = dialog(&window, "Pilih cadangan FlowSpace")
        .pick_file()
        .await
    else {
        return Ok(None);
    };
    let bytes = fs::read(file.path()).map_err(|error| format!("File gagal dibaca: {error}"))?;
    Ok(Some(OpenedBackup {
        name: file.file_name(),
        contents: decode_text(bytes)?,
    }))
}

/// Menyimpan salinan data sekarang, baru kemudian mengganti isi database.
/// Bila salinan gagal ditulis, database tidak disentuh.
#[tauri::command]
pub async fn restore_backup(
    app: AppHandle,
    instances: State<'_, DbInstances>,
    data: BackupData,
    current_name: String,
    current_contents: String,
) -> Result<String, String> {
    let instances = instances.0.read().await;
    let Some(DbPool::Sqlite(pool)) = instances.get(DB_URL) else {
        return Err("Database belum terbuka.".into());
    };

    let copy_failed = |error: String| {
        format!("Pemulihan dibatalkan, salinan data sekarang gagal disimpan: {error}")
    };
    let directory = app
        .path()
        .app_config_dir()
        .map_err(|error| copy_failed(error.to_string()))?
        .join(SAFETY_DIR);
    fs::create_dir_all(&directory).map_err(|error| copy_failed(error.to_string()))?;
    let copy = copy_path(&directory, &current_name)
        .ok_or_else(|| copy_failed("nama file tidak sah".into()))?;
    write_file(&copy, &current_contents).map_err(|error| copy_failed(error.to_string()))?;

    replace_all(pool, &data)
        .await
        .map_err(|error| format!("Pemulihan gagal, data Anda tidak berubah: {error}"))?;
    Ok(copy.display().to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use sqlx::sqlite::SqlitePoolOptions;

    /// Database di memori dengan skema dan data contoh yang sama seperti aplikasi.
    async fn seeded_pool() -> SqlitePool {
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .connect("sqlite::memory:")
            .await
            .unwrap();
        for sql in [
            include_str!("../../src/db/migrations/001_init.sql"),
            include_str!("../../src/db/migrations/002_add_indexes.sql"),
            include_str!("../../src/db/migrations/003_seed.sql"),
        ] {
            sqlx::raw_sql(sql).execute(&pool).await.unwrap();
        }
        pool
    }

    async fn counts(pool: &SqlitePool) -> (i64, i64, i64) {
        sqlx::query_as(
            "SELECT (SELECT COUNT(*) FROM projects), (SELECT COUNT(*) FROM tasks), (SELECT COUNT(*) FROM transactions)",
        )
        .fetch_one(pool)
        .await
        .unwrap()
    }

    fn backup(transaction_type: &str) -> BackupData {
        serde_json::from_value(json!({
            "projects": [{
                "id": "b1", "name": "Toko 'Batik'", "description": null, "startDate": "2026-12-01",
                "deadline": "2026-12-31", "status": "aktif", "totalBudget": 18000000,
                "color": "#FF6B35", "createdAt": "2026-12-01 08:00:00", "updatedAt": "2026-12-01 08:00:00"
            }],
            "tasks": [{
                "id": "b1", "title": "Kirim invoice", "description": null, "status": "todo",
                "priority": "tinggi", "deadline": null, "projectId": "b1",
                "createdAt": "2026-12-01 08:00:00", "updatedAt": "2026-12-01 08:00:00"
            }],
            "transactions": [{
                "id": "b1", "date": "2026-12-05", "description": "Termin 1", "amount": 7500000,
                "type": transaction_type, "category": "Freelance", "notes": null, "projectId": "b1",
                "createdAt": "2026-12-05 08:00:00"
            }]
        }))
        .unwrap()
    }

    #[test]
    fn replaces_everything_with_the_backup() {
        tauri::async_runtime::block_on(async {
            let pool = seeded_pool().await;
            assert_eq!(counts(&pool).await, (4, 15, 36));

            replace_all(&pool, &backup("pemasukan")).await.unwrap();

            assert_eq!(counts(&pool).await, (1, 1, 1));
            let row: (String, String, i64, String) = sqlx::query_as(
                "SELECT p.name, typeof(x.amount), x.amount, x.project_id FROM transactions x JOIN projects p ON p.id = x.project_id",
            )
            .fetch_one(&pool)
            .await
            .unwrap();
            assert_eq!(
                row,
                (
                    "Toko 'Batik'".into(),
                    "integer".into(),
                    7500000,
                    "b1".into()
                )
            );
        });
    }

    #[test]
    fn keeps_the_old_data_when_a_row_is_refused() {
        tauri::async_runtime::block_on(async {
            let pool = seeded_pool().await;

            // Baris terakhir melanggar CHECK setelah semua tabel dikosongkan.
            assert!(replace_all(&pool, &backup("hibah")).await.is_err());

            assert_eq!(counts(&pool).await, (4, 15, 36));
        });
    }

    #[test]
    fn keeps_the_copy_inside_its_folder() {
        let directory = Path::new("data");
        for name in [
            "salinan.json",
            "../../salinan.json",
            "C:\\Windows\\salinan.json",
        ] {
            assert_eq!(
                copy_path(directory, name),
                Some(directory.join("salinan.json"))
            );
        }
        assert_eq!(copy_path(directory, ".."), None);
    }

    #[test]
    fn refuses_damaged_text() {
        assert_eq!(decode_text("é".into()).unwrap(), "é");
        assert!(decode_text(vec![b'{', 0xE9, 0xFF, b'}']).is_err());
    }

    #[test]
    fn overwrites_a_file_without_leaving_a_temporary_one() {
        let directory =
            std::env::temp_dir().join(format!("flowspace-backup-test-{}", std::process::id()));
        fs::create_dir_all(&directory).unwrap();
        let path = directory.join("cadangan.json");

        write_file(&path, "lama").unwrap();
        write_file(&path, "baru").unwrap();

        assert_eq!(fs::read_to_string(&path).unwrap(), "baru");
        assert_eq!(fs::read_dir(&directory).unwrap().count(), 1);
        assert!(write_file(&directory.join("tidak-ada").join("x.json"), "x").is_err());
        fs::remove_dir_all(&directory).unwrap();
    }
}
