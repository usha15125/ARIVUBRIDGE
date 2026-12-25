import type { AssessmentEvidenceRecord, SubjectId } from '../types/assessment'
import type { FacultyClass, FictionalStudentRecord } from '../types/faculty'

/**
 * Strictly fictional demonstration classes and anonymized student profiles.
 * These records are NEVER mixed with real student session evidence.
 */
export const FACULTY_DEMO_CLASSES: FacultyClass[] = [
  {
    id: 'msc-ds-sem1',
    name: {
      en: 'MSc Data Science – Semester 1',
      ta: 'MSc தரவு அறிவியல் – பருவம் 1',
      hi: 'MSc डेटा साइंस – सेमेस्टर 1',
    },
    programme: {
      en: 'Postgraduate · Demo Cohort',
      ta: 'முதுகலைப் படிப்பு · மாதிரி குழு',
      hi: 'स्नातकोत्तर · डेमो समूह',
    },
    subjectIds: ['statistics', 'data_science'],
    isFictionalDemo: true,
  },
  {
    id: 'bsc-cs',
    name: {
      en: 'BSc Computer Science',
      ta: 'BSc கணினி அறிவியல்',
      hi: 'BSc कंप्यूटर साइंस',
    },
    programme: {
      en: 'Undergraduate · Demo Cohort',
      ta: 'இளங்கலைப் படிப்பு · மாதிரி குழு',
      hi: 'स्नातक · डेमो समूह',
    },
    subjectIds: ['computer_science', 'statistics'],
    isFictionalDemo: true,
  },
  {
    id: 'ds-foundation',
    name: {
      en: 'Data Science Foundation Group',
      ta: 'தரவு அறிவியல் அடிப்படைக் குழு',
      hi: 'डेटा साइंस फाउंडेशन समूह',
    },
    programme: {
      en: 'Bridge Cohort · Demo Group',
      ta: 'இணைப்புக் குழு · மாதிரி குழு',
      hi: 'ब्रिज समूह · डेमो समूह',
    },
    subjectIds: ['statistics', 'computer_science', 'data_science'],
    isFictionalDemo: true,
  },
]

function rec(
  studentId: string,
  subjectId: SubjectId,
  topicId: string,
  conceptId: string,
  questionId: string,
  isCorrect: boolean,
  difficulty: 'foundational' | 'intermediate' | 'applied',
  answeredAt: string,
  prerequisiteConceptIds: string[],
): AssessmentEvidenceRecord {
  return {
    studentIdPlaceholder: studentId,
    subjectId,
    topicId,
    conceptId,
    questionId,
    selectedOptionId: isCorrect ? 'b' : 'a',
    correctOptionId: 'b',
    isCorrect,
    difficulty,
    answeredAt,
    prerequisiteConceptIds,
  }
}

export const FICTIONAL_DEMO_STUDENTS: FictionalStudentRecord[] = [
  // ---------- MSc Data Science – Semester 1 (6 fictional students) ----------
  {
    id: 'demo-ds-101',
    code: 'DS-101',
    displayName: 'Demo Learner A1',
    classId: 'msc-ds-sem1',
    programme: { en: 'MSc Data Science', ta: 'MSc தரவு அறிவியல்', hi: 'MSc डेटा साइंस' },
    semester: '1',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-ds-101', 'statistics', 'stat-descriptive', 'stat_desc_dispersion', 'q-stat-1', true, 'foundational', '2026-12-20T09:10:00Z', ['stat_number_ordering']),
      rec('demo-ds-101', 'statistics', 'stat-descriptive', 'stat_desc_dispersion', 'demo-stat-1b', true, 'intermediate', '2026-12-22T09:20:00Z', ['stat_number_ordering']),
      rec('demo-ds-101', 'statistics', 'stat-central-tendency', 'stat_mmm_outlier_robustness', 'q-stat-2', false, 'foundational', '2026-12-20T09:18:00Z', ['stat_arithmetic_mean']),
      rec('demo-ds-101', 'statistics', 'stat-central-tendency', 'stat_mmm_outlier_robustness', 'demo-stat-2b', false, 'intermediate', '2026-12-22T09:28:00Z', ['stat_arithmetic_mean']),
      rec('demo-ds-101', 'data_science', 'ds-preprocessing', 'ds_prep_imputation', 'q-ds-1', false, 'foundational', '2026-12-21T11:00:00Z', ['stat_mmm_outlier_robustness']),
      rec('demo-ds-101', 'data_science', 'ds-preprocessing', 'ds_prep_imputation', 'demo-ds-1b', false, 'intermediate', '2026-12-23T11:15:00Z', ['stat_mmm_outlier_robustness']),
    ],
  },
  {
    id: 'demo-ds-102',
    code: 'DS-102',
    displayName: 'Demo Learner A2',
    classId: 'msc-ds-sem1',
    programme: { en: 'MSc Data Science', ta: 'MSc தரவு அறிவியல்', hi: 'MSc डेटा साइंस' },
    semester: '1',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-ds-102', 'statistics', 'stat-descriptive', 'stat_desc_dispersion', 'q-stat-1', true, 'foundational', '2026-12-20T10:00:00Z', ['stat_number_ordering']),
      rec('demo-ds-102', 'statistics', 'stat-descriptive', 'stat_desc_dispersion', 'demo-stat-1b', true, 'intermediate', '2026-12-22T10:15:00Z', ['stat_number_ordering']),
      rec('demo-ds-102', 'statistics', 'stat-probability', 'stat_prob_complement', 'q-stat-4', false, 'intermediate', '2026-12-20T10:25:00Z', ['stat_fraction_basics']),
      rec('demo-ds-102', 'statistics', 'stat-probability', 'stat_prob_complement', 'demo-stat-4b', false, 'intermediate', '2026-12-22T10:35:00Z', ['stat_fraction_basics']),
      rec('demo-ds-102', 'data_science', 'ds-eda', 'ds_eda_scatter_plot', 'q-ds-2', true, 'foundational', '2026-12-21T14:00:00Z', ['stat_variables_types']),
      rec('demo-ds-102', 'data_science', 'ds-eda', 'ds_eda_scatter_plot', 'demo-ds-2b', true, 'intermediate', '2026-12-23T14:15:00Z', ['stat_variables_types']),
    ],
  },
  {
    id: 'demo-ds-103',
    code: 'DS-103',
    displayName: 'Demo Learner A3',
    classId: 'msc-ds-sem1',
    programme: { en: 'MSc Data Science', ta: 'MSc தரவு அறிவியல்', hi: 'MSc डेटा साइंस' },
    semester: '1',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-ds-103', 'statistics', 'stat-central-tendency', 'stat_mmm_outlier_robustness', 'q-stat-2', false, 'foundational', '2026-12-20T12:00:00Z', ['stat_arithmetic_mean']),
      rec('demo-ds-103', 'statistics', 'stat-central-tendency', 'stat_mmm_outlier_robustness', 'demo-stat-2b', false, 'intermediate', '2026-12-22T12:20:00Z', ['stat_arithmetic_mean']),
      rec('demo-ds-103', 'statistics', 'stat-probability', 'stat_prob_complement', 'q-stat-4', false, 'intermediate', '2026-12-21T08:15:00Z', ['stat_fraction_basics']),
      rec('demo-ds-103', 'statistics', 'stat-probability', 'stat_prob_complement', 'demo-stat-4b', false, 'intermediate', '2026-12-23T08:30:00Z', ['stat_fraction_basics']),
      rec('demo-ds-103', 'data_science', 'ds-preprocessing', 'ds_prep_imputation', 'q-ds-1', false, 'foundational', '2026-12-21T16:00:00Z', ['stat_mmm_outlier_robustness']),
      rec('demo-ds-103', 'data_science', 'ds-preprocessing', 'ds_prep_imputation', 'demo-ds-1b', true, 'intermediate', '2026-12-23T16:20:00Z', ['stat_mmm_outlier_robustness']),
    ],
  },
  {
    id: 'demo-ds-104',
    code: 'DS-104',
    displayName: 'Demo Learner A4',
    classId: 'msc-ds-sem1',
    programme: { en: 'MSc Data Science', ta: 'MSc தரவு அறிவியல்', hi: 'MSc डेटा साइंस' },
    semester: '1',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-ds-104', 'statistics', 'stat-descriptive', 'stat_desc_dispersion', 'q-stat-1', true, 'foundational', '2026-12-20T15:00:00Z', ['stat_number_ordering']),
      rec('demo-ds-104', 'statistics', 'stat-descriptive', 'stat_desc_dispersion', 'demo-stat-1b', true, 'intermediate', '2026-12-22T15:10:00Z', ['stat_number_ordering']),
      rec('demo-ds-104', 'data_science', 'ds-eda', 'ds_eda_scatter_plot', 'q-ds-2', true, 'foundational', '2026-12-21T15:30:00Z', ['stat_variables_types']),
      rec('demo-ds-104', 'data_science', 'ds-classification', 'ds_clf_precision_metric', 'q-ds-4', false, 'intermediate', '2026-12-23T15:40:00Z', ['ds_confusion_matrix']),
    ],
  },
  {
    id: 'demo-ds-105',
    code: 'DS-105',
    displayName: 'Demo Learner A5',
    classId: 'msc-ds-sem1',
    programme: { en: 'MSc Data Science', ta: 'MSc தரவு அறிவியல்', hi: 'MSc डेटा साइंस' },
    semester: '1',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-ds-105', 'statistics', 'stat-variance-sd', 'stat_var_sd_relation', 'q-stat-3', true, 'foundational', '2026-12-20T11:00:00Z', ['stat_square_root']),
      rec('demo-ds-105', 'statistics', 'stat-variance-sd', 'stat_var_sd_relation', 'demo-stat-3b', false, 'intermediate', '2026-12-22T11:20:00Z', ['stat_square_root']),
      rec('demo-ds-105', 'data_science', 'ds-preprocessing', 'ds_prep_imputation', 'q-ds-1', false, 'foundational', '2026-12-21T11:45:00Z', ['stat_mmm_outlier_robustness']),
      rec('demo-ds-105', 'data_science', 'ds-preprocessing', 'ds_prep_imputation', 'demo-ds-1b', false, 'intermediate', '2026-12-23T12:00:00Z', ['stat_mmm_outlier_robustness']),
    ],
  },
  {
    id: 'demo-ds-106',
    code: 'DS-106',
    displayName: 'Demo Learner A6',
    classId: 'msc-ds-sem1',
    programme: { en: 'MSc Data Science', ta: 'MSc தரவு அறிவியல்', hi: 'MSc डेटा साइंस' },
    semester: '1',
    isFictionalDemo: true,
    evidenceRecords: [],
  },

  // ---------- BSc Computer Science (5 fictional students) ----------
  {
    id: 'demo-cs-201',
    code: 'CS-201',
    displayName: 'Demo Learner B1',
    classId: 'bsc-cs',
    programme: { en: 'BSc Computer Science', ta: 'BSc கணினி அறிவியல்', hi: 'BSc कंप्यूटर साइंस' },
    semester: '3',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-cs-201', 'computer_science', 'cs-programming', 'cs_prog_while_loop', 'q-cs-1', true, 'foundational', '2026-12-20T09:00:00Z', ['cs_boolean_conditions']),
      rec('demo-cs-201', 'computer_science', 'cs-programming', 'cs_prog_while_loop', 'demo-cs-1b', true, 'intermediate', '2026-12-22T09:15:00Z', ['cs_boolean_conditions']),
      rec('demo-cs-201', 'computer_science', 'cs-algorithms', 'cs_algo_binary_search_complexity', 'q-cs-3', false, 'intermediate', '2026-12-21T10:00:00Z', ['cs_sorted_arrays']),
      rec('demo-cs-201', 'computer_science', 'cs-algorithms', 'cs_algo_binary_search_complexity', 'demo-cs-3b', false, 'applied', '2026-12-23T10:20:00Z', ['cs_sorted_arrays']),
    ],
  },
  {
    id: 'demo-cs-202',
    code: 'CS-202',
    displayName: 'Demo Learner B2',
    classId: 'bsc-cs',
    programme: { en: 'BSc Computer Science', ta: 'BSc கணினி அறிவியல்', hi: 'BSc कंप्यूटर साइंस' },
    semester: '3',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-cs-202', 'computer_science', 'cs-programming', 'cs_prog_while_loop', 'q-cs-1', true, 'foundational', '2026-12-20T11:00:00Z', ['cs_boolean_conditions']),
      rec('demo-cs-202', 'computer_science', 'cs-programming', 'cs_prog_while_loop', 'demo-cs-1b', true, 'intermediate', '2026-12-22T11:15:00Z', ['cs_boolean_conditions']),
      rec('demo-cs-202', 'computer_science', 'cs-data-structures', 'cs_ds_stack_lifo', 'q-cs-2', true, 'foundational', '2026-12-21T11:30:00Z', ['cs_array_indexing']),
      rec('demo-cs-202', 'computer_science', 'cs-algorithms', 'cs_algo_binary_search_complexity', 'q-cs-3', false, 'intermediate', '2026-12-21T12:00:00Z', ['cs_sorted_arrays']),
      rec('demo-cs-202', 'computer_science', 'cs-algorithms', 'cs_algo_binary_search_complexity', 'demo-cs-3b', false, 'applied', '2026-12-23T12:15:00Z', ['cs_sorted_arrays']),
    ],
  },
  {
    id: 'demo-cs-203',
    code: 'CS-203',
    displayName: 'Demo Learner B3',
    classId: 'bsc-cs',
    programme: { en: 'BSc Computer Science', ta: 'BSc கணினி அறிவியல்', hi: 'BSc कंप्यूटर साइंस' },
    semester: '3',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-cs-203', 'computer_science', 'cs-databases', 'cs_db_primary_key', 'q-cs-4', true, 'foundational', '2026-12-20T14:00:00Z', ['cs_relational_tables']),
      rec('demo-cs-203', 'computer_science', 'cs-databases', 'cs_db_primary_key', 'demo-cs-4b', true, 'intermediate', '2026-12-22T14:20:00Z', ['cs_relational_tables']),
      rec('demo-cs-203', 'statistics', 'stat-descriptive', 'stat_desc_dispersion', 'q-stat-1', true, 'foundational', '2026-12-21T14:40:00Z', ['stat_number_ordering']),
    ],
  },
  {
    id: 'demo-cs-204',
    code: 'CS-204',
    displayName: 'Demo Learner B4',
    classId: 'bsc-cs',
    programme: { en: 'BSc Computer Science', ta: 'BSc கணினி அறிவியல்', hi: 'BSc कंप्यूटर साइंस' },
    semester: '3',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-cs-204', 'computer_science', 'cs-operating-systems', 'cs_os_cpu_scheduler', 'q-cs-5', false, 'intermediate', '2026-12-21T16:00:00Z', ['cs_process_states']),
    ],
  },
  {
    id: 'demo-cs-205',
    code: 'CS-205',
    displayName: 'Demo Learner B5',
    classId: 'bsc-cs',
    programme: { en: 'BSc Computer Science', ta: 'BSc கணினி அறிவியல்', hi: 'BSc कंप्यूटर साइंस' },
    semester: '3',
    isFictionalDemo: true,
    evidenceRecords: [],
  },

  // ---------- Data Science Foundation Group (4 fictional students) ----------
  {
    id: 'demo-fd-301',
    code: 'FD-301',
    displayName: 'Demo Learner C1',
    classId: 'ds-foundation',
    programme: { en: 'DS Foundation', ta: 'DS அடிப்படை', hi: 'DS फाउंडेशन' },
    semester: '1',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-fd-301', 'statistics', 'stat-central-tendency', 'stat_mmm_outlier_robustness', 'q-stat-2', false, 'foundational', '2026-12-20T09:00:00Z', ['stat_arithmetic_mean']),
      rec('demo-fd-301', 'statistics', 'stat-central-tendency', 'stat_mmm_outlier_robustness', 'demo-stat-2b', false, 'intermediate', '2026-12-22T09:30:00Z', ['stat_arithmetic_mean']),
      rec('demo-fd-301', 'data_science', 'ds-eda', 'ds_eda_scatter_plot', 'q-ds-2', true, 'foundational', '2026-12-21T10:00:00Z', ['stat_variables_types']),
      rec('demo-fd-301', 'data_science', 'ds-eda', 'ds_eda_scatter_plot', 'demo-ds-2b', true, 'intermediate', '2026-12-23T10:15:00Z', ['stat_variables_types']),
    ],
  },
  {
    id: 'demo-fd-302',
    code: 'FD-302',
    displayName: 'Demo Learner C2',
    classId: 'ds-foundation',
    programme: { en: 'DS Foundation', ta: 'DS அடிப்படை', hi: 'DS फाउंडेशन' },
    semester: '1',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-fd-302', 'computer_science', 'cs-programming', 'cs_prog_while_loop', 'q-cs-1', true, 'foundational', '2026-12-20T12:00:00Z', ['cs_boolean_conditions']),
      rec('demo-fd-302', 'computer_science', 'cs-programming', 'cs_prog_while_loop', 'demo-cs-1b', false, 'intermediate', '2026-12-22T12:15:00Z', ['cs_boolean_conditions']),
      rec('demo-fd-302', 'statistics', 'stat-probability', 'stat_prob_complement', 'q-stat-4', false, 'intermediate', '2026-12-21T13:00:00Z', ['stat_fraction_basics']),
      rec('demo-fd-302', 'statistics', 'stat-probability', 'stat_prob_complement', 'demo-stat-4b', false, 'intermediate', '2026-12-23T13:20:00Z', ['stat_fraction_basics']),
    ],
  },
  {
    id: 'demo-fd-303',
    code: 'FD-303',
    displayName: 'Demo Learner C3',
    classId: 'ds-foundation',
    programme: { en: 'DS Foundation', ta: 'DS அடிப்படை', hi: 'DS फाउंडेशन' },
    semester: '1',
    isFictionalDemo: true,
    evidenceRecords: [
      rec('demo-fd-303', 'statistics', 'stat-central-tendency', 'stat_mmm_outlier_robustness', 'q-stat-2', false, 'foundational', '2026-12-21T15:00:00Z', ['stat_arithmetic_mean']),
      rec('demo-fd-303', 'statistics', 'stat-central-tendency', 'stat_mmm_outlier_robustness', 'demo-stat-2b', false, 'intermediate', '2026-12-23T15:20:00Z', ['stat_arithmetic_mean']),
    ],
  },
  {
    id: 'demo-fd-304',
    code: 'FD-304',
    displayName: 'Demo Learner C4',
    classId: 'ds-foundation',
    programme: { en: 'DS Foundation', ta: 'DS அடிப்படை', hi: 'DS फाउंडेशन' },
    semester: '1',
    isFictionalDemo: true,
    evidenceRecords: [],
  },
]
