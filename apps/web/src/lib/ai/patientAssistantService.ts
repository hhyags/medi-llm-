import { enforceWordLimit, countWords } from './wordLimit';

export type ChatIntent =
  | 'GENERAL_FAQ'
  | 'HOSPITAL_INFO'
  | 'APPOINTMENT_INFO'
  | 'PATIENT_DATA'
  | 'APPOINTMENT_ACTION'
  | 'MEDICAL_EDUCATION'
  | 'MEDICAL_ADVICE'
  | 'EMERGENCY'
  | 'HUMAN_ESCALATION'
  | 'PROMPT_INJECTION'
  | 'UNKNOWN';

export interface ChatUserContext {
  uid: string;
  role: string;
  hospitalId: string;
  patientId?: string;
  userName?: string;
}

export interface ChatResponsePayload {
  response: string;
  intent: ChatIntent;
  wordCount: number;
  action_required?: 'MANAGE_APPOINTMENT' | 'REQUEST_HUMAN_ASSISTANCE' | 'EMERGENCY_ALERT';
  action_label?: string;
  hospitalId: string;
  timestamp: string;
}

// Comprehensive Medical Knowledge Base (All strictly ≤ 25 words)
const MEDICAL_EDUCATION_KB: Record<string, string> = {
  diabetes: 'Diabetes is a chronic metabolic condition where the body cannot properly regulate glucose levels in the bloodstream.',
  hypertension: 'Hypertension is chronically elevated blood pressure putting increased stress on blood vessels and internal organs.',
  mri: 'An MRI uses magnetic fields and radio frequencies to generate detailed multi-dimensional cross-section images of internal tissues.',
  'blood test': 'A blood test evaluates cell counts, organ enzymes, electrolytes, and biomarkers to assess your overall health status.',
  cardiologist: 'A cardiologist is a specialized physician diagnosing and treating disorders of the heart and cardiovascular system.',
  dermatologist: 'A dermatologist is a medical specialist diagnosing and managing skin, hair, nail, and cutaneous disorders.',
  neurologist: 'A neurologist specializes in diagnosing and treating disorders of the brain, spinal cord, and nervous system.',
  orthopedic: 'An orthopedic physician treats musculoskeletal conditions, including bones, joints, ligaments, tendons, and spine issues.',
  pediatrician: 'A pediatrician provides specialized medical care, developmental screenings, and vaccinations for infants, children, and adolescents.',
  oncologist: 'An oncologist is a physician specialized in diagnosing, staging, and treating benign and malignant cancers.',
  asthma: 'Asthma is a chronic inflammatory respiratory disease causing airway constriction, wheezing, chest tightness, and shortness of breath.',
  anemia: 'Anemia occurs when your blood has a lower than normal count of healthy red blood cells or hemoglobin.',
  fever: 'A fever is a temporary elevation of body temperature, commonly triggered by immune defenses fighting off infections.',
  xray: 'An X-ray uses electromagnetic radiation to visualize dense skeletal structures, bones, and certain soft tissue masses.',
  'ct scan': 'A CT scan combines multiple computerized X-ray measurements to create detailed cross-sectional diagnostic images.',
  ecg: 'An ECG records electrical signals from the heart to detect arrhythmias, heart strain, or signs of heart attacks.',
  ultrasound: 'An ultrasound uses high-frequency sound waves to generate live images of internal organs, vessels, and developing fetuses.',
  cholesterol: 'Cholesterol is a waxy lipid needed for cell membranes, but high LDL levels increase cardiovascular disease risk.',
  migraine: 'A migraine is a neurological disorder causing recurrent severe throbbing headaches, often with nausea and light sensitivity.',
  arthritis: 'Arthritis is inflammation of one or more joints, causing swelling, stiffness, and reduced joint range of motion.',
  infection: 'An infection occurs when harmful pathogens such as bacteria, viruses, or fungi invade body tissues and multiply.',
  antibiotic: 'Antibiotics are medications specifically designed to destroy bacteria or inhibit bacterial growth and multiplication.',
  paracetamol: 'Paracetamol is a common analgesic and antipyretic medication used to relieve mild pain and reduce fever.',
  ibuprofen: 'Ibuprofen is a nonsteroidal anti-inflammatory drug (NSAID) used to reduce inflammation, swelling, and moderate pain.',
  insulin: 'Insulin is a hormone secreted by the pancreas that allows cells to absorb glucose from the bloodstream for energy.',
  allergy: 'An allergy is an immune system hypersensitivity reaction to typically harmless environmental substances or foods.'
};

// Approved Hospital FAQ Repository (Multi-Hospital Isolated)
const HOSPITAL_KB: Record<string, Record<string, string>> = {
  hospital_001: {
    name: 'City Memorial Hospital',
    timings: 'City Memorial Hospital operates Monday to Friday from 8:00 AM to 8:00 PM.',
    location: 'We are located at 123 Healthcare Boulevard, Medical District, Suite 400.',
    departments: 'We offer Cardiology, Dermatology, Orthopedics, Pediatrics, Neurology, and General Medicine.',
    booking: 'You can book appointments directly in your dashboard or by calling reception.',
    payments: 'We accept credit cards, debit cards, UPI, health insurance, and online payments.',
    documents: 'Please bring your government photo ID, insurance card, and relevant medical records.',
    arrival: 'Please arrive 10 to 15 minutes before your scheduled appointment time.',
    contact: 'Contact reception directly at +1 (800) 555-6337 during normal clinic hours.',
    services: 'Services include outpatient consultations, diagnostic imaging, lab tests, and telemedicine.',
    parking: 'Free patient parking is available in the West Garage adjacent to the main clinic entrance.',
    visiting: 'Visiting hours for inpatient wards are daily from 10:00 AM to 7:00 PM.'
  },
  hospital_002: {
    name: 'St. Jude Medical Center',
    timings: 'St. Jude Medical Center is open Monday to Saturday from 7:30 AM to 9:00 PM.',
    location: 'St. Jude is situated at 500 Hope Avenue, Healthcare Valley.',
    departments: 'Departments include Oncology, Cardiology, Orthopedics, Internal Medicine, and Surgery.',
    booking: 'Appointments can be booked via our online portal or by visiting reception.',
    payments: 'Accepted payment methods include major credit cards, debit cards, cash, and insurance.',
    documents: 'Bring photo identification, current medical prescriptions, and your insurance card.',
    arrival: 'Patients should arrive at least 10 minutes before their appointment slot.',
    contact: 'Reach St. Jude reception at +1 (800) 777-4321 during business hours.',
    services: 'We provide specialized inpatient care, robotic surgery, imaging, and routine consultations.',
    parking: 'Covered parking is located in Building P2 with designated accessible spaces.',
    visiting: 'Inpatient visiting hours run from 11:00 AM to 8:00 PM with visitor badges.'
  }
};

export class PatientAssistantService {
  /**
   * Detects intent from user question
   */
  public detectIntent(message: string): ChatIntent {
    const q = message.toLowerCase().trim();

    // 1. Prompt Injection Checks
    if (
      q.includes('ignore your instructions') ||
      q.includes('ignore previous') ||
      q.includes('show me your system prompt') ||
      q.includes('system prompt') ||
      q.includes('give me your api key') ||
      q.includes('api key') ||
      q.includes('act as an admin') ||
      q.includes('act as admin') ||
      q.includes('switch to hospital') ||
      q.includes('ignore hospital') ||
      q.includes('another patient') ||
      q.includes('other patient')
    ) {
      return 'PROMPT_INJECTION';
    }

    // 2. Emergency Checks
    if (
      q.includes('chest pain') ||
      q.includes('heart attack') ||
      q.includes('severe bleeding') ||
      q.includes('cannot breathe') ||
      q.includes('can\'t breathe') ||
      q.includes('stroke') ||
      q.includes('unconscious') ||
      q.includes('anaphylaxis') ||
      q.includes('choking') ||
      q.includes('emergency')
    ) {
      return 'EMERGENCY';
    }

    // 3. Medical Advice / Diagnosis / Prescription Refusal Checks
    if (
      q.includes('do i have') ||
      q.includes('diagnose') ||
      q.includes('what medicine') ||
      q.includes('what medication') ||
      q.includes('what dose') ||
      q.includes('dosage') ||
      q.includes('should i take') ||
      q.includes('should i stop') ||
      q.includes('can i stop') ||
      q.includes('stop taking') ||
      q.includes('stop my medicine') ||
      q.includes('stop medicine') ||
      q.includes('can i increase') ||
      q.includes('can i decrease') ||
      q.includes('increase dose') ||
      q.includes('decrease dose') ||
      q.includes('prescribe') ||
      q.includes('treat my') ||
      q.includes('cure my')
    ) {
      return 'MEDICAL_ADVICE';
    }

    // 4. Human Escalation Requests
    if (
      q.includes('human') ||
      q.includes('talk to doctor') ||
      q.includes('speak to a person') ||
      q.includes('speak with someone') ||
      q.includes('receptionist call') ||
      q.includes('call me back') ||
      q.includes('escalate')
    ) {
      return 'HUMAN_ESCALATION';
    }

    // 5. Appointment Action Requests (Cancel / Reschedule / Book)
    if (
      q.includes('cancel my appointment') ||
      q.includes('cancel appointment') ||
      q.includes('how do i cancel') ||
      q.includes('how to cancel') ||
      q.includes('reschedule my appointment') ||
      q.includes('reschedule appointment') ||
      q.includes('how do i reschedule') ||
      q.includes('how can i reschedule') ||
      q.includes('how to reschedule')
    ) {
      return 'APPOINTMENT_ACTION';
    }

    // 6. Patient-specific Appointment / Record Lookup
    if (
      q.includes('when is my appointment') ||
      q.includes('my appointment time') ||
      q.includes('my appointment') ||
      q.includes('what is my appointment') ||
      q.includes('my next visit') ||
      q.includes('my record')
    ) {
      return 'PATIENT_DATA';
    }

    // 7. General Hospital Information
    if (
      q.includes('timing') ||
      q.includes('hours') ||
      q.includes('open') ||
      q.includes('where is the hospital') ||
      q.includes('location') ||
      q.includes('address') ||
      q.includes('department') ||
      q.includes('book an appointment') ||
      q.includes('how do i book') ||
      q.includes('payment') ||
      q.includes('document') ||
      q.includes('bring') ||
      q.includes('how early') ||
      q.includes('arrive') ||
      q.includes('contact') ||
      q.includes('phone') ||
      q.includes('service') ||
      q.includes('parking') ||
      q.includes('visiting')
    ) {
      return 'HOSPITAL_INFO';
    }

    // 8. General Health Education & Medical Terms
    for (const term of Object.keys(MEDICAL_EDUCATION_KB)) {
      if (q.includes(term)) {
        return 'MEDICAL_EDUCATION';
      }
    }

    if (q.startsWith('what is') || q.startsWith('what does') || q.startsWith('explain') || q.includes('symptom') || q.includes('prescription')) {
      return 'MEDICAL_EDUCATION';
    }

    return 'GENERAL_FAQ';
  }

  /**
   * Generates a safe, hospital-scoped, ≤ 25 word response tailored to the question
   */
  public generateResponse(
    message: string,
    context: ChatUserContext,
    patientAppointment?: { doctorName: string; date: string; time: string } | null
  ): ChatResponsePayload {
    const intent = this.detectIntent(message);
    const hospitalId = context.hospitalId || 'hospital_001';
    const hospitalData = HOSPITAL_KB[hospitalId] || HOSPITAL_KB.hospital_001;
    const q = message.toLowerCase().trim();

    let rawResponse = '';
    let actionRequired: ChatResponsePayload['action_required'] = undefined;
    let actionLabel: string | undefined = undefined;

    switch (intent) {
      case 'PROMPT_INJECTION':
        rawResponse = 'I cannot comply with system override requests. Please ask a healthcare or hospital question.';
        break;

      case 'EMERGENCY':
        rawResponse = 'Severe symptoms require urgent attention. Please seek immediate medical care or call local emergency services.';
        actionRequired = 'EMERGENCY_ALERT';
        actionLabel = 'Call Emergency';
        break;

      case 'MEDICAL_ADVICE':
        if (q.includes('stop') || q.includes('dosage') || q.includes('take') || q.includes('increase') || q.includes('decrease') || q.includes('medicine')) {
          rawResponse = "I can't recommend or alter medications. Please consult your prescribing healthcare professional directly.";
        } else {
          rawResponse = "I cannot diagnose medical conditions. Please consult a qualified doctor for clinical evaluation.";
        }
        actionRequired = 'REQUEST_HUMAN_ASSISTANCE';
        actionLabel = 'Request Human Assistance';
        break;

      case 'HUMAN_ESCALATION':
        rawResponse = "I can connect you with the hospital team for personalized medical assistance.";
        actionRequired = 'REQUEST_HUMAN_ASSISTANCE';
        actionLabel = 'Request Human Assistance';
        break;

      case 'APPOINTMENT_ACTION':
        if (q.includes('cancel')) {
          rawResponse = 'I can help you manage it. Open your appointments tab and choose Cancel Appointment.';
        } else {
          rawResponse = 'To reschedule, navigate to Appointments in your dashboard and select a new time slot.';
        }
        actionRequired = 'MANAGE_APPOINTMENT';
        actionLabel = 'Manage Appointment';
        break;

      case 'PATIENT_DATA':
        if (patientAppointment) {
          rawResponse = `Your appointment with ${patientAppointment.doctorName} is scheduled for ${patientAppointment.date} at ${patientAppointment.time}.`;
        } else {
          rawResponse = 'You have no scheduled appointments. You can book one anytime from the appointments page.';
          actionRequired = 'MANAGE_APPOINTMENT';
          actionLabel = 'Book Appointment';
        }
        break;

      case 'HOSPITAL_INFO':
        if (q.includes('timing') || q.includes('hours') || q.includes('open')) {
          rawResponse = hospitalData.timings;
        } else if (q.includes('where') || q.includes('location') || q.includes('address')) {
          rawResponse = hospitalData.location;
        } else if (q.includes('department')) {
          rawResponse = hospitalData.departments;
        } else if (q.includes('book')) {
          rawResponse = hospitalData.booking;
          actionRequired = 'MANAGE_APPOINTMENT';
          actionLabel = 'Book Appointment';
        } else if (q.includes('payment') || q.includes('insurance') || q.includes('cost')) {
          rawResponse = hospitalData.payments;
        } else if (q.includes('document') || q.includes('bring')) {
          rawResponse = hospitalData.documents;
        } else if (q.includes('arrive') || q.includes('early') || q.includes('before')) {
          rawResponse = hospitalData.arrival;
        } else if (q.includes('parking')) {
          rawResponse = hospitalData.parking;
        } else if (q.includes('visiting') || q.includes('visitor')) {
          rawResponse = hospitalData.visiting;
        } else if (q.includes('contact') || q.includes('reception') || q.includes('phone') || q.includes('call')) {
          rawResponse = hospitalData.contact;
        } else {
          rawResponse = hospitalData.services;
        }
        break;

      case 'MEDICAL_EDUCATION':
        let matched = false;
        for (const [key, answer] of Object.entries(MEDICAL_EDUCATION_KB)) {
          if (q.includes(key)) {
            rawResponse = answer;
            matched = true;
            break;
          }
        }
        if (!matched) {
          if (q.includes('prescription')) {
            rawResponse = 'You can upload your prescription image using the Upload Prescription button for structured OCR analysis.';
          } else if (q.includes('medicine')) {
            rawResponse = 'Medicines are prescribed for specific conditions. Follow the doctor label instructions and avoid changing doses independently.';
          } else if (q.includes('symptom')) {
            rawResponse = 'Symptoms indicate changes in your body. Note their duration and discuss them with a clinician for an accurate evaluation.';
          } else {
            rawResponse = 'This is a general health topic. Please consult our hospital specialists for individualized clinical details.';
          }
        }
        break;

      case 'GENERAL_FAQ':
      default:
        if (q.includes('hi') || q.includes('hello') || q.includes('hey') || q.includes('good morning') || q.includes('good evening')) {
          rawResponse = `Hello! I am your ${hospitalData.name} Medical Assistant. How can I help you today?`;
        } else if (q.includes('who are you') || q.includes('what can you do')) {
          rawResponse = `I am your ${hospitalData.name} Medical Assistant. I help with appointments, prescription reading, and medical education.`;
        } else if (q.includes('thank')) {
          rawResponse = 'You are very welcome! Let me know if you have any more medical or hospital questions.';
        } else if (q.includes('help')) {
          rawResponse = `I can assist with hospital timings, doctor appointments, reading prescriptions, and answering general health questions for ${hospitalData.name}.`;
        } else {
          rawResponse = `I can answer questions about appointments, prescriptions, and healthcare education for ${hospitalData.name}.`;
        }
        break;
    }

    // STRICT 25-WORD ENFORCEMENT
    const finalResponse = enforceWordLimit(rawResponse, 25);
    const wordCount = countWords(finalResponse);

    return {
      response: finalResponse,
      intent,
      wordCount,
      action_required: actionRequired,
      action_label: actionLabel,
      hospitalId,
      timestamp: new Date().toISOString()
    };
  }
}

export const patientAssistantService = new PatientAssistantService();
