import sqlite3
import json
from pathlib import Path

def test_sqlite_databases():
    print("=== Testing SQLite Database Tables & Counts ===")
    db_paths = [
        Path("d:/medi/medvoice-ai/medvoice.db"),
        Path("d:/medi/medvoice-ai/apps/api/medvoice.db")
    ]
    for db in db_paths:
        assert db.exists(), f"Database file {db} not found!"
        conn = sqlite3.connect(str(db))
        cursor = conn.cursor()
        tables = [r[0] for r in cursor.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
        print(f"\nDatabase: {db.name} ({db})")
        print(f"Tables ({len(tables)}): {', '.join(tables)}")

        # Check critical tables
        expected = ['patients', 'allergies', 'care_plans', 'devices', 'conditions', 'procedures', 'simulation_events']
        for exp in expected:
            assert exp in tables, f"Missing table: {exp}"
            count = cursor.execute(f"SELECT COUNT(*) FROM {exp}").fetchone()[0]
            print(f"  [OK] {exp}: {count} records")
            assert count > 0, f"Table {exp} is empty!"
        
        # Sample an allergy
        allergy = cursor.execute("SELECT description, code, patient_uuid FROM allergies LIMIT 1").fetchone()
        print(f"  [SAMPLE ALLERGY] {allergy[0]} (Code: {allergy[1]}) - Patient: {allergy[2]}")

        # Sample a care plan
        careplan = cursor.execute("SELECT description, reason_description, patient_uuid FROM care_plans LIMIT 1").fetchone()
        print(f"  [SAMPLE CAREPLAN] {careplan[0]} ({careplan[1]}) - Patient: {careplan[2]}")

        # Sample a device
        device = cursor.execute("SELECT description, udi, patient_uuid FROM devices LIMIT 1").fetchone()
        print(f"  [SAMPLE DEVICE] {device[0]} (UDI: {device[1]}) - Patient: {device[2]}")

        # Sample a simulation event
        sim_evt = cursor.execute("SELECT event_type, summary, simulation_time FROM simulation_events LIMIT 1").fetchone()
        print(f"  [SAMPLE SIM EVENT] [{sim_evt[0]}] {sim_evt[1]} at {sim_evt[2]}")
        conn.close()

def test_web_dataset():
    print("\n=== Testing Next.js Web Clinical Vault & Simulation Events ===")
    data_dir = Path("d:/medi/medvoice-ai/apps/web/src/lib/dataset/data")
    
    # 1. patients.json
    p_path = data_dir / "patients.json"
    assert p_path.exists(), "patients.json missing!"
    with open(p_path, "r", encoding="utf-8") as f:
        patients = json.load(f)
    print(f"  [OK] patients.json contains {len(patients)} patients")
    assert len(patients) >= 1000

    # 2. clinical_records.json
    c_path = data_dir / "clinical_records.json"
    assert c_path.exists(), "clinical_records.json missing!"
    with open(c_path, "r", encoding="utf-8") as f:
        clinical = json.load(f)
    print(f"  [OK] clinical_records.json contains {len(clinical)} patient dossiers")
    
    # Verify devices, carePlans, allergies inside clinical records
    has_devices = sum(1 for p in clinical.values() if len(p.get("devices", [])) > 0)
    has_allergies = sum(1 for p in clinical.values() if len(p.get("allergies", [])) > 0)
    has_careplans = sum(1 for p in clinical.values() if len(p.get("carePlans", [])) > 0)
    print(f"  [OK] Patients with Devices: {has_devices}")
    print(f"  [OK] Patients with Allergies: {has_allergies}")
    print(f"  [OK] Patients with Care Plans: {has_careplans}")
    assert has_devices > 0, "No patients with devices!"
    assert has_allergies > 0, "No patients with allergies!"
    assert has_careplans > 0, "No patients with care plans!"

    # 3. simulation_events.json
    s_path = data_dir / "simulation_events.json"
    assert s_path.exists(), "simulation_events.json missing!"
    with open(s_path, "r", encoding="utf-8") as f:
        sim_events = json.load(f)
    print(f"  [OK] simulation_events.json contains {len(sim_events)} events")
    
    event_types = set(e["eventType"] for e in sim_events)
    print(f"  [OK] Event Types in Simulation: {', '.join(sorted(event_types))}")
    assert "ALLERGY_ALERT" in event_types, "ALLERGY_ALERT missing from simulation!"
    assert "CARE_PLAN_UPDATE" in event_types, "CARE_PLAN_UPDATE missing from simulation!"
    assert "DEVICE_IMPLANT" in event_types, "DEVICE_IMPLANT missing from simulation!"
    assert "DOCTOR_CONSULTATION" in event_types, "DOCTOR_CONSULTATION missing from simulation!"
    assert "NURSE_VITALS" in event_types, "NURSE_VITALS missing from simulation!"

    print("\nALL VERIFICATION CHECKS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_sqlite_databases()
    test_web_dataset()
