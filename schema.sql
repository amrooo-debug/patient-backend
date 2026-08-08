-- Patient backend schema for Cloudflare D1 (SQLite)
-- Mirrors the contract expected by the Patient Android app.

DROP TABLE IF EXISTS tests;
DROP TABLE IF EXISTS patients;

CREATE TABLE patients (
                          id         TEXT PRIMARY KEY,
                          condition  TEXT NOT NULL DEFAULT 'Stable',
                          name       TEXT NOT NULL,
                          address    TEXT NOT NULL DEFAULT '',
                          mobile     TEXT NOT NULL DEFAULT '',
                          email      TEXT NOT NULL DEFAULT '',
                          birthdate  TEXT NOT NULL DEFAULT '',
                          gender     TEXT NOT NULL DEFAULT '',
                          photo      TEXT NOT NULL DEFAULT '',
                          created_at TEXT NOT NULL,
                          updated_at TEXT NOT NULL,
                          v          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE tests (
                       id         TEXT PRIMARY KEY,
                       patient_id TEXT NOT NULL,
                       type       TEXT NOT NULL DEFAULT '',
                       reading    TEXT NOT NULL DEFAULT '',
                       date       TEXT NOT NULL DEFAULT '',
                       FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE INDEX idx_tests_patient_id ON tests(patient_id);