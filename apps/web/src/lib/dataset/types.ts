// MedFlow AI CRM — Synthea Dataset Types & Internal Model Definitions

export interface SyntheaPatientRow {
  Id: string;
  BIRTHDATE: string;
  DEATHDATE?: string;
  SSN?: string;
  DRIVERS?: string;
  PASSPORT?: string;
  PREFIX?: string;
  FIRST: string;
  LAST: string;
  SUFFIX?: string;
  MAIDEN?: string;
  MARITAL?: string;
  RACE?: string;
  ETHNICITY?: string;
  GENDER: string;
  BIRTHPLACE?: string;
  ADDRESS?: string;
  CITY?: string;
  STATE?: string;
  COUNTY?: string;
  ZIP?: string;
  LAT?: string;
  LON?: string;
  HEALTHCARE_EXPENSES?: string;
  HEALTHCARE_COVERAGE?: string;
}

export interface SyntheaEncounterRow {
  Id: string;
  START: string;
  STOP: string;
  PATIENT: string;
  ORGANIZATION: string;
  PROVIDER: string;
  PAYER: string;
  ENCOUNTERCLASS: string;
  CODE: string;
  DESCRIPTION: string;
  BASE_ENCOUNTER_COST: string;
  TOTAL_CLAIM_COST: string;
  PAYER_COVERAGE: string;
  REASONCODE?: string;
  REASONDESCRIPTION?: string;
}

export interface SyntheaConditionRow {
  START: string;
  STOP?: string;
  PATIENT: string;
  ENCOUNTER: string;
  CODE: string;
  DESCRIPTION: string;
}

export interface SyntheaAllergyRow {
  START: string;
  STOP?: string;
  PATIENT: string;
  ENCOUNTER: string;
  CODE: string;
  DESCRIPTION: string;
}

export interface SyntheaMedicationRow {
  START: string;
  STOP?: string;
  PATIENT: string;
  PAYER?: string;
  ENCOUNTER: string;
  CODE: string;
  DESCRIPTION: string;
  BASE_COST?: string;
  PAYER_COVERAGE?: string;
  DISPENSES?: string;
  TOTALCOST?: string;
  REASONCODE?: string;
  REASONDESCRIPTION?: string;
}

export interface SyntheaObservationRow {
  DATE: string;
  PATIENT: string;
  ENCOUNTER: string;
  CODE: string;
  DESCRIPTION: string;
  VALUE: string;
  UNITS?: string;
  TYPE: string;
}

export interface SyntheaCarePlanRow {
  Id: string;
  START: string;
  STOP?: string;
  PATIENT: string;
  ENCOUNTER: string;
  CODE: string;
  DESCRIPTION: string;
  REASONCODE?: string;
  REASONDESCRIPTION?: string;
}

export interface SyntheaProcedureRow {
  DATE: string;
  PATIENT: string;
  ENCOUNTER: string;
  CODE: string;
  DESCRIPTION: string;
  BASE_COST?: string;
  REASONCODE?: string;
  REASONDESCRIPTION?: string;
}

export interface SyntheaImagingStudyRow {
  Id: string;
  DATE: string;
  PATIENT: string;
  ENCOUNTER: string;
  BODYSITE_CODE?: string;
  BODYSITE_DESCRIPTION?: string;
  MODALITY_CODE?: string;
  MODALITY_DESCRIPTION?: string;
  SOP_CODE?: string;
  SOP_DESCRIPTION?: string;
}

export interface SyntheaImmunizationRow {
  DATE: string;
  PATIENT: string;
  ENCOUNTER: string;
  CODE: string;
  DESCRIPTION: string;
  BASE_COST?: string;
}

export interface SyntheaDeviceRow {
  START: string;
  STOP?: string;
  PATIENT: string;
  ENCOUNTER: string;
  CODE: string;
  DESCRIPTION: string;
  UDI?: string;
}

export interface SyntheaProviderRow {
  Id: string;
  ORGANIZATION: string;
  NAME: string;
  GENDER: string;
  SPECIALITY: string;
  ADDRESS?: string;
  CITY?: string;
  STATE?: string;
  ZIP?: string;
  LAT?: string;
  LON?: string;
  UTILIZATION?: string;
}

export interface SyntheaOrganizationRow {
  Id: string;
  NAME: string;
  ADDRESS?: string;
  CITY?: string;
  STATE?: string;
  ZIP?: string;
  LAT?: string;
  LON?: string;
  PHONE?: string;
  REVENUE?: string;
  UTILIZATION?: string;
}

export interface SyntheaPayerRow {
  Id: string;
  NAME: string;
  ADDRESS?: string;
  CITY?: string;
  STATE_HEADQUARTERED?: string;
  ZIP?: string;
  PHONE?: string;
}

export interface SyntheaPayerTransitionRow {
  PATIENT: string;
  START_YEAR: string;
  END_YEAR: string;
  PAYER: string;
  OWNERSHIP?: string;
}

// --- Sanitized Internal Record Models ---
export interface PatientInternal {
  id: string;
  sourcePatientId: string;
  hospitalId: string;
  name: string;
  birthDate: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  assignedDoctorId: string;
  assignedNurseId?: string;
  activeConditionsCount: number;
  totalEncountersCount: number;
  lastVisitDate?: string;
  createdAt: string;
}

export interface PatientPublicView {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  lastVisit?: string;
  activeConditionsCount: number;
}
