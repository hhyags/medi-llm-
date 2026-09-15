import os
import csv
import json
import sqlite3
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent.parent
ROOT_DIR = BASE_DIR.parent.parent
CSV_DIR = Path("D:/medi/medicse file")
WEB_DATA_DIR = ROOT_DIR / "apps" / "web" / "src" / "lib" / "dataset" / "data"

DB_PATHS = [
    ROOT_DIR / "medvoice.db",
    BASE_DIR / "medvoice.db",
]

def init_tables(conn):
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS hospital_info (
        id INTEGER PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        address VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        emergency_contact VARCHAR(50) NOT NULL,
        operating_hours VARCHAR(100) NOT NULL,
        description TEXT
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS departments (
        id INTEGER PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        code VARCHAR(20) NOT NULL UNIQUE,
        description TEXT,
        location VARCHAR(100)
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS doctors (
        id INTEGER PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        department_id INTEGER NOT NULL,
        specialization VARCHAR(100) NOT NULL,
        consultation_fee FLOAT NOT NULL,
        experience_years INTEGER,
        bio TEXT,
        working_days VARCHAR(100),
        working_hours VARCHAR(100),
        FOREIGN KEY (department_id) REFERENCES departments (id)
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS doctor_schedules (
        id INTEGER PRIMARY KEY,
        doctor_id INTEGER NOT NULL,
        date VARCHAR(20) NOT NULL,
        available_slots JSON NOT NULL,
        FOREIGN KEY (doctor_id) REFERENCES doctors (id)
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS patients (
        id INTEGER PRIMARY KEY,
        synthea_id VARCHAR(64),
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        email VARCHAR(100),
        birthdate VARCHAR(20),
        gender VARCHAR(20)
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS appointments (
        id VARCHAR(20) PRIMARY KEY,
        patient_name VARCHAR(100) NOT NULL,
        patient_phone VARCHAR(20) NOT NULL,
        patient_id INTEGER,
        doctor_id INTEGER NOT NULL,
        department_id INTEGER NOT NULL,
        appointment_date VARCHAR(20) NOT NULL,
        appointment_time VARCHAR(20) NOT NULL,
        status VARCHAR(20),
        created_at DATETIME,
        FOREIGN KEY (patient_id) REFERENCES patients (id),
        FOREIGN KEY (doctor_id) REFERENCES doctors (id),
        FOREIGN KEY (department_id) REFERENCES departments (id)
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS allergies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER,
        patient_uuid VARCHAR(64),
        start_date VARCHAR(30),
        stop_date VARCHAR(30),
        code VARCHAR(50),
        description VARCHAR(255) NOT NULL,
        encounter_id VARCHAR(64)
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS care_plans (
        id VARCHAR(64) PRIMARY KEY,
        patient_id INTEGER,
        patient_uuid VARCHAR(64),
        start_date VARCHAR(30),
        stop_date VARCHAR(30),
        code VARCHAR(50),
        description VARCHAR(255) NOT NULL,
        reason_code VARCHAR(50),
        reason_description VARCHAR(255),
        encounter_id VARCHAR(64)
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS devices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER,
        patient_uuid VARCHAR(64),
        start_date VARCHAR(30),
        stop_date VARCHAR(30),
        code VARCHAR(50),
        description VARCHAR(255) NOT NULL,
        udi VARCHAR(255),
        encounter_id VARCHAR(64)
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS conditions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER,
        patient_uuid VARCHAR(64),
        start_date VARCHAR(30),
        stop_date VARCHAR(30),
        code VARCHAR(50),
        description VARCHAR(255) NOT NULL,
        encounter_id VARCHAR(64)
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS procedures (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER,
        patient_uuid VARCHAR(64),
        date VARCHAR(30),
        code VARCHAR(50),
        description VARCHAR(255) NOT NULL,
        reason_code VARCHAR(50),
        reason_description VARCHAR(255),
        encounter_id VARCHAR(64)
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS simulation_events (
        id VARCHAR(50) PRIMARY KEY,
        event_id VARCHAR(50),
        hospital_id VARCHAR(50),
        simulation_time VARCHAR(35) NOT NULL,
        event_type VARCHAR(50) NOT NULL,
        patient_id VARCHAR(50),
        patient_name VARCHAR(100),
        doctor_id VARCHAR(50),
        nurse_id VARCHAR(50),
        department VARCHAR(100),
        summary TEXT NOT NULL,
        details JSON,
        processed INTEGER DEFAULT 0
    );
    """)
    # Add missing columns if patients table already existed
    cursor.execute("PRAGMA table_info(patients);")
    cols = [r[1] for r in cursor.fetchall()]
    if "synthea_id" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN synthea_id VARCHAR(64);")
    if "birthdate" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN birthdate VARCHAR(20);")
    if "gender" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN gender VARCHAR(20);")
    conn.commit()

def populate_db(db_path):
    print(f"\nPopulating SQLite database at {db_path}...")
    conn = sqlite3.connect(str(db_path))
    init_tables(conn)
    cursor = conn.cursor()

    # 1. Patients
    patient_map = {} # uuid -> int id
    patients_file = CSV_DIR / "patients.csv"
    if patients_file.exists():
        cursor.execute("DELETE FROM patients;")
        with open(patients_file, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            p_rows = []
            for idx, r in enumerate(reader, 1):
                p_uuid = r["Id"]
                name = f"{r.get('FIRST', '')} {r.get('LAST', '')}".strip() or f"Patient {idx}"
                phone = f"+9198{str(10000000 + idx)[-8:]}"
                email = f"{r.get('FIRST', 'patient').lower()}.{idx}@medflow.local"
                p_rows.append((idx, p_uuid, name, phone, email, r.get("BIRTHDATE"), r.get("GENDER")))
                patient_map[p_uuid] = idx
            cursor.executemany("INSERT INTO patients (id, synthea_id, name, phone, email, birthdate, gender) VALUES (?, ?, ?, ?, ?, ?, ?)", p_rows)
            print(f"  [OK] Inserted {len(p_rows)} patients.")

    # 2. Allergies
    allergies_file = CSV_DIR / "allergies.csv"
    if allergies_file.exists():
        cursor.execute("DELETE FROM allergies;")
        with open(allergies_file, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            al_rows = []
            for r in reader:
                p_uuid = r.get("PATIENT")
                p_id = patient_map.get(p_uuid)
                al_rows.append((p_id, p_uuid, r.get("START"), r.get("STOP"), r.get("CODE"), r.get("DESCRIPTION"), r.get("ENCOUNTER")))
            cursor.executemany("INSERT INTO allergies (patient_id, patient_uuid, start_date, stop_date, code, description, encounter_id) VALUES (?, ?, ?, ?, ?, ?, ?)", al_rows)
            print(f"  [OK] Inserted {len(al_rows)} allergies.")

    # 3. Care Plans
    careplans_file = CSV_DIR / "careplans.csv"
    if careplans_file.exists():
        cursor.execute("DELETE FROM care_plans;")
        with open(careplans_file, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            cp_rows = []
            for r in reader:
                p_uuid = r.get("PATIENT")
                p_id = patient_map.get(p_uuid)
                cp_rows.append((r.get("Id"), p_id, p_uuid, r.get("START"), r.get("STOP"), r.get("CODE"), r.get("DESCRIPTION"), r.get("REASONCODE"), r.get("REASONDESCRIPTION"), r.get("ENCOUNTER")))
            cursor.executemany("INSERT INTO care_plans (id, patient_id, patient_uuid, start_date, stop_date, code, description, reason_code, reason_description, encounter_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", cp_rows)
            print(f"  [OK] Inserted {len(cp_rows)} care plans.")

    # 4. Devices
    devices_file = CSV_DIR / "devices.csv"
    if devices_file.exists():
        cursor.execute("DELETE FROM devices;")
        with open(devices_file, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            dev_rows = []
            for r in reader:
                p_uuid = r.get("PATIENT")
                p_id = patient_map.get(p_uuid)
                dev_rows.append((p_id, p_uuid, r.get("START"), r.get("STOP"), r.get("CODE"), r.get("DESCRIPTION"), r.get("UDI"), r.get("ENCOUNTER")))
            cursor.executemany("INSERT INTO devices (patient_id, patient_uuid, start_date, stop_date, code, description, udi, encounter_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", dev_rows)
            print(f"  [OK] Inserted {len(dev_rows)} devices.")

    # 5. Conditions (sample top 10k)
    conditions_file = CSV_DIR / "conditions.csv"
    if conditions_file.exists():
        cursor.execute("DELETE FROM conditions;")
        with open(conditions_file, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            cond_rows = []
            for r in reader:
                p_uuid = r.get("PATIENT")
                p_id = patient_map.get(p_uuid)
                cond_rows.append((p_id, p_uuid, r.get("START"), r.get("STOP"), r.get("CODE"), r.get("DESCRIPTION"), r.get("ENCOUNTER")))
                if len(cond_rows) >= 10000:
                    break
            cursor.executemany("INSERT INTO conditions (patient_id, patient_uuid, start_date, stop_date, code, description, encounter_id) VALUES (?, ?, ?, ?, ?, ?, ?)", cond_rows)
            print(f"  [OK] Inserted {len(cond_rows)} conditions.")

    # 6. Procedures (sample top 10k)
    procedures_file = CSV_DIR / "procedures.csv"
    if procedures_file.exists():
        cursor.execute("DELETE FROM procedures;")
        with open(procedures_file, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            proc_rows = []
            for r in reader:
                p_uuid = r.get("PATIENT")
                p_id = patient_map.get(p_uuid)
                proc_rows.append((p_id, p_uuid, r.get("DATE"), r.get("CODE"), r.get("DESCRIPTION"), r.get("REASONCODE"), r.get("REASONDESCRIPTION"), r.get("ENCOUNTER")))
                if len(proc_rows) >= 10000:
                    break
            cursor.executemany("INSERT INTO procedures (patient_id, patient_uuid, date, code, description, reason_code, reason_description, encounter_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", proc_rows)
            print(f"  [OK] Inserted {len(proc_rows)} procedures.")

    # 7. Simulation Events
    sim_events_file = WEB_DATA_DIR / "simulation_events.json"
    if sim_events_file.exists():
        cursor.execute("DELETE FROM simulation_events;")
        with open(sim_events_file, "r", encoding="utf-8") as f:
            events = json.load(f)
            evt_rows = []
            for e in events:
                evt_rows.append((
                    e.get("id"),
                    e.get("eventId"),
                    e.get("hospitalId", "hospital_001"),
                    e.get("simulationTime"),
                    e.get("eventType"),
                    e.get("patientId"),
                    e.get("patientName"),
                    e.get("doctorId"),
                    e.get("nurseId"),
                    e.get("department"),
                    e.get("summary"),
                    json.dumps(e.get("details", {})),
                    1 if e.get("processed") else 0
                ))
            cursor.executemany("""
            INSERT INTO simulation_events (id, event_id, hospital_id, simulation_time, event_type, patient_id, patient_name, doctor_id, nurse_id, department, summary, details, processed)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, evt_rows)
            print(f"  [OK] Inserted {len(evt_rows)} simulation events into SQLite.")

    conn.commit()
    conn.close()
    print(f"Successfully seeded database at {db_path}")

def main():
    print("============================================================")
    print("MEDVOICE AI — SYNTHEA CLINICAL DATA & SIMULATION SEEDER")
    print("============================================================")
    for p in DB_PATHS:
        populate_db(p)

if __name__ == "__main__":
    main()
