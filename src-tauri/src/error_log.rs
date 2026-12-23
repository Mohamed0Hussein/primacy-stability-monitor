//! Append-only error log in the app's log folder, trimmed so it never grows
//! without bound. Same format and limits as the Electron version.

use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::Path;

const MAX_BYTES: u64 = 2 * 1024 * 1024;
const KEEP_BYTES: usize = 1024 * 1024;
pub const FILE_NAME: &str = "error.log";

pub fn append(dir: &Path, source: &str, message: &str, stack: &str) -> std::io::Result<()> {
    fs::create_dir_all(dir)?;
    let file = dir.join(FILE_NAME);
    if fs::metadata(&file).map(|m| m.len() > MAX_BYTES).unwrap_or(false) {
        let buf = fs::read(&file)?;
        fs::write(&file, &buf[buf.len() - KEEP_BYTES..])?;
    }
    let stamp = chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
    let mut f = OpenOptions::new().create(true).append(true).open(&file)?;
    writeln!(f, "{stamp} [{source}] {message}\n{stack}")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn appends_entries() {
        let dir = tempfile::tempdir().unwrap();
        append(dir.path(), "render", "boom", "at App").unwrap();
        append(dir.path(), "window", "second", "").unwrap();
        let text = fs::read_to_string(dir.path().join(FILE_NAME)).unwrap();
        assert!(text.contains("[render] boom\nat App\n"));
        assert!(text.contains("[window] second\n"));
    }

    #[test]
    fn trims_to_last_megabyte_once_over_two() {
        let dir = tempfile::tempdir().unwrap();
        let file = dir.path().join(FILE_NAME);
        let mut big = vec![b'a'; (MAX_BYTES as usize) + 10];
        let tail = b"TAIL-MARKER";
        let n = big.len();
        big[n - tail.len()..].copy_from_slice(tail);
        fs::write(&file, &big).unwrap();

        append(dir.path(), "x", "after trim", "").unwrap();
        let out = fs::read(&file).unwrap();
        assert!(out.len() < KEEP_BYTES + 200, "trimmed to ~1 MB, got {}", out.len());
        let text = String::from_utf8_lossy(&out);
        assert!(text.contains("TAIL-MARKER"), "keeps the newest bytes");
        assert!(text.ends_with("[x] after trim\n\n"));
    }

    #[test]
    fn creates_missing_folder() {
        let dir = tempfile::tempdir().unwrap();
        let nested = dir.path().join("a/b");
        append(&nested, "s", "m", "").unwrap();
        assert!(nested.join(FILE_NAME).exists());
    }
}
