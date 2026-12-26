mod backup;

use tauri_plugin_sql::{Migration, MigrationKind};

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![
        Migration {
            version: 1,
            description: "init",
            sql: include_str!("../../src/db/migrations/001_init.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "add_indexes",
            sql: include_str!("../../src/db/migrations/002_add_indexes.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "seed",
            sql: include_str!("../../src/db/migrations/003_seed.sql"),
            kind: MigrationKind::Up,
        },
    ];

    tauri::Builder::default()
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations(backup::DB_URL, migrations)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            greet,
            backup::save_backup,
            backup::open_backup,
            backup::restore_backup
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
