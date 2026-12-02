/* ==========================================================================
   Multi-Hospital Emergency Resource Allocation System (MHMS)
   data.js — LocalStorage Data Layer & Realistic 5-Hospital Demo Seed Data
   NOTE: All data is simulated locally in browser LocalStorage for demonstration.
   ========================================================================== */

(function () {
  'use strict';

  window.MHMS = window.MHMS || {};

  const STORAGE_KEY = 'mhms_demo_state_v1';
  const SESSION_KEY = 'mhms_demo_session_v1';

  // Helper to compute relative dates from today (YYYY-MM-DD) so expiry & demo dates stay relevant
  function daysFromToday(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  }

  function buildSeedData() {
    return {
      meta: {
        version: '1.0.0',
        seededAt: new Date().toISOString(),
        isSimulatedDemo: true
      },

      users: [
        {
          id: 'USR-001',
          name: 'Dr. Elena Vance',
          email: 'superadmin@mhms.demo',
          password: 'demo123',
          role: 'Super Admin',
          hospitalId: 'ALL',
          phone: '+1 (555) 100-0001',
          department: 'Network Command Center',
          avatarInitials: 'EV'
        },
        {
          id: 'USR-002',
          name: 'Marcus Thorne',
          email: 'admin@mhms.demo',
          password: 'demo123',
          role: 'Hospital Admin',
          hospitalId: 'HOSP-001',
          phone: '+1 (555) 100-0002',
          department: 'Hospital Administration',
          avatarInitials: 'MT'
        },
        {
          id: 'USR-003',
          name: 'Dr. Arjun Patel',
          email: 'doctor@mhms.demo',
          password: 'demo123',
          role: 'Doctor',
          hospitalId: 'HOSP-001',
          doctorId: 'DOC-001',
          phone: '+1 (555) 100-0003',
          department: 'Emergency Medicine',
          avatarInitials: 'AP'
        },
        {
          id: 'USR-004',
          name: 'Sarah Jenkins',
          email: 'nurse@mhms.demo',
          password: 'demo123',
          role: 'Nurse',
          hospitalId: 'HOSP-002',
          staffId: 'STF-001',
          phone: '+1 (555) 100-0004',
          department: 'ICU Nursing',
          avatarInitials: 'SJ'
        },
        {
          id: 'USR-005',
          name: 'Carlos Mendez',
          email: 'driver@mhms.demo',
          password: 'demo123',
          role: 'Ambulance Driver',
          hospitalId: 'HOSP-001',
          ambulanceId: 'AMB-001',
          phone: '+1 (555) 100-0005',
          department: 'Emergency Fleet Dispatch',
          avatarInitials: 'CM'
        },
        {
          id: 'USR-006',
          name: 'Priya Nair',
          email: 'pharmacist@mhms.demo',
          password: 'demo123',
          role: 'Pharmacist',
          hospitalId: 'HOSP-003',
          staffId: 'STF-003',
          phone: '+1 (555) 100-0006',
          department: 'Central Pharmacy',
          avatarInitials: 'PN'
        }
      ],

      hospitals: [
        {
          id: 'HOSP-001',
          name: 'Metro Central Medical Center',
          code: 'MCMC',
          city: 'Metro Downtown',
          address: '450 Civic Plaza Ave, Downtown District',
          phone: '+1 (555) 210-4000',
          emergencyPhone: '+1 (555) 210-9111',
          email: 'dispatch@metrocentral.demo',
          director: 'Dr. Richard Sterling',
          traumaLevel: 'Level I Trauma',
          status: 'Operational',
          ventilatorsTotal: 42,
          ventilatorsAvailable: 14,
          oxygenSupplyPct: 92,
          operatingRooms: 12,
          bloodBankStatus: 'Adequate',
          mapX: 48,
          mapY: 46
        },
        {
          id: 'HOSP-002',
          name: 'St. Jude Coastal General Hospital',
          code: 'SJCG',
          city: 'Harborview East',
          address: '1120 Shoreline Blvd, Harborview East',
          phone: '+1 (555) 340-5100',
          emergencyPhone: '+1 (555) 340-9111',
          email: 'ops@stjudecoastal.demo',
          director: 'Dr. Hannah Brooks',
          traumaLevel: 'Level I Cardiac & Trauma',
          status: 'Operational',
          ventilatorsTotal: 34,
          ventilatorsAvailable: 9,
          oxygenSupplyPct: 86,
          operatingRooms: 9,
          bloodBankStatus: 'Adequate',
          mapX: 78,
          mapY: 32
        },
        {
          id: 'HOSP-003',
          name: 'Green Valley Regional Hospital',
          code: 'GVRH',
          city: 'Northwood Suburbs',
          address: '890 Pinecrest Way, Northwood',
          phone: '+1 (555) 480-6200',
          emergencyPhone: '+1 (555) 480-9111',
          email: 'care@greenvalley.demo',
          director: 'Dr. Samuel Okafor',
          traumaLevel: 'Level II Pediatric & Trauma',
          status: 'Operational',
          ventilatorsTotal: 26,
          ventilatorsAvailable: 11,
          oxygenSupplyPct: 95,
          operatingRooms: 7,
          bloodBankStatus: 'High Reserve',
          mapX: 30,
          mapY: 22
        },
        {
          id: 'HOSP-004',
          name: 'Summit Care Emergency Institute',
          code: 'SCEI',
          city: 'Westside Tech Park',
          address: '215 Innovation Drive, Westside',
          phone: '+1 (555) 590-7300',
          emergencyPhone: '+1 (555) 590-9111',
          email: 'er@summitcare.demo',
          director: 'Dr. Mei-Ling Zhou',
          traumaLevel: 'Level I Neuro & Burn',
          status: 'High Load',
          ventilatorsTotal: 30,
          ventilatorsAvailable: 5,
          oxygenSupplyPct: 74,
          operatingRooms: 10,
          bloodBankStatus: 'Low O-Neg',
          mapX: 18,
          mapY: 66
        },
        {
          id: 'HOSP-005',
          name: 'Mercy Riverside Specialty Hospital',
          code: 'MRSH',
          city: 'South Riverfront',
          address: '77 Riverwalk Terrace, South District',
          phone: '+1 (555) 670-8400',
          emergencyPhone: '+1 (555) 670-9111',
          email: 'info@mercyriverside.demo',
          director: 'Dr. David Alvarez',
          traumaLevel: 'Level II Isolation & Specialty',
          status: 'Operational',
          ventilatorsTotal: 28,
          ventilatorsAvailable: 12,
          oxygenSupplyPct: 89,
          operatingRooms: 6,
          bloodBankStatus: 'Adequate',
          mapX: 70,
          mapY: 76
        }
      ],

      beds: [
        // Metro Central Medical Center (HOSP-001)
        { id: 'BED-101', hospitalId: 'HOSP-001', ward: 'ICU-A', roomNumber: '101A', type: 'ICU', status: 'Occupied', patientId: 'PAT-001', ventilator: true, oxygen: true },
        { id: 'BED-102', hospitalId: 'HOSP-001', ward: 'ICU-A', roomNumber: '102A', type: 'ICU', status: 'Available', patientId: null, ventilator: true, oxygen: true },
        { id: 'BED-103', hospitalId: 'HOSP-001', ward: 'ER-Bay', roomNumber: 'ER-01', type: 'Emergency', status: 'Occupied', patientId: 'PAT-002', ventilator: true, oxygen: true },
        { id: 'BED-104', hospitalId: 'HOSP-001', ward: 'ER-Bay', roomNumber: 'ER-02', type: 'Emergency', status: 'Available', patientId: null, ventilator: false, oxygen: true },
        { id: 'BED-105', hospitalId: 'HOSP-001', ward: 'Gen-East', roomNumber: '201', type: 'General', status: 'Occupied', patientId: 'PAT-003', ventilator: false, oxygen: true },
        { id: 'BED-106', hospitalId: 'HOSP-001', ward: 'Private-3', roomNumber: '304', type: 'Private', status: 'Reserved', patientId: null, ventilator: false, oxygen: true },
        { id: 'BED-107', hospitalId: 'HOSP-001', ward: 'Iso-Wing', roomNumber: 'ISO-1', type: 'Isolation', status: 'Available', patientId: null, ventilator: true, oxygen: true },

        // St. Jude Coastal General Hospital (HOSP-002)
        { id: 'BED-201', hospitalId: 'HOSP-002', ward: 'Cardiac-ICU', roomNumber: 'C-101', type: 'ICU', status: 'Occupied', patientId: 'PAT-004', ventilator: true, oxygen: true },
        { id: 'BED-202', hospitalId: 'HOSP-002', ward: 'Cardiac-ICU', roomNumber: 'C-102', type: 'ICU', status: 'Reserved', patientId: null, ventilator: true, oxygen: true },
        { id: 'BED-203', hospitalId: 'HOSP-002', ward: 'ER-Coast', roomNumber: 'ER-11', type: 'Emergency', status: 'Available', patientId: null, ventilator: true, oxygen: true },
        { id: 'BED-204', hospitalId: 'HOSP-002', ward: 'Gen-Ward B', roomNumber: '210', type: 'General', status: 'Occupied', patientId: 'PAT-005', ventilator: false, oxygen: true },
        { id: 'BED-205', hospitalId: 'HOSP-002', ward: 'Private-Bay', roomNumber: '402', type: 'Private', status: 'Available', patientId: null, ventilator: false, oxygen: true },
        { id: 'BED-206', hospitalId: 'HOSP-002', ward: 'Peds-2', roomNumber: 'P-201', type: 'Pediatric', status: 'Available', patientId: null, ventilator: false, oxygen: true },

        // Green Valley Regional Hospital (HOSP-003)
        { id: 'BED-301', hospitalId: 'HOSP-003', ward: 'PICU', roomNumber: 'PICU-1', type: 'Pediatric', status: 'Occupied', patientId: 'PAT-006', ventilator: true, oxygen: true },
        { id: 'BED-302', hospitalId: 'HOSP-003', ward: 'PICU', roomNumber: 'PICU-2', type: 'Pediatric', status: 'Available', patientId: null, ventilator: true, oxygen: true },
        { id: 'BED-303', hospitalId: 'HOSP-003', ward: 'Gen-North', roomNumber: '115', type: 'General', status: 'Occupied', patientId: 'PAT-007', ventilator: false, oxygen: true },
        { id: 'BED-304', hospitalId: 'HOSP-003', ward: 'ER-North', roomNumber: 'ER-04', type: 'Emergency', status: 'Available', patientId: null, ventilator: false, oxygen: true },
        { id: 'BED-305', hospitalId: 'HOSP-003', ward: 'ICU-North', roomNumber: 'ICU-3', type: 'ICU', status: 'Available', patientId: null, ventilator: true, oxygen: true },
        { id: 'BED-306', hospitalId: 'HOSP-003', ward: 'Private-Suite', roomNumber: '501', type: 'Private', status: 'Occupied', patientId: 'PAT-008', ventilator: false, oxygen: true },

        // Summit Care Emergency Institute (HOSP-004)
        { id: 'BED-401', hospitalId: 'HOSP-004', ward: 'Neuro-ICU', roomNumber: 'N-101', type: 'ICU', status: 'Occupied', patientId: 'PAT-009', ventilator: true, oxygen: true },
        { id: 'BED-402', hospitalId: 'HOSP-004', ward: 'Trauma-ER', roomNumber: 'T-01', type: 'Emergency', status: 'Occupied', patientId: 'PAT-010', ventilator: true, oxygen: true },
        { id: 'BED-403', hospitalId: 'HOSP-004', ward: 'Trauma-ER', roomNumber: 'T-02', type: 'Emergency', status: 'Reserved', patientId: null, ventilator: true, oxygen: true },
        { id: 'BED-404', hospitalId: 'HOSP-004', ward: 'Burn-Iso', roomNumber: 'B-01', type: 'Isolation', status: 'Available', patientId: null, ventilator: true, oxygen: true },
        { id: 'BED-405', hospitalId: 'HOSP-004', ward: 'Gen-West', roomNumber: '310', type: 'General', status: 'Available', patientId: null, ventilator: false, oxygen: true },

        // Mercy Riverside Specialty Hospital (HOSP-005)
        { id: 'BED-501', hospitalId: 'HOSP-005', ward: 'Iso-Unit 1', roomNumber: 'ISO-101', type: 'Isolation', status: 'Occupied', patientId: 'PAT-011', ventilator: true, oxygen: true },
        { id: 'BED-502', hospitalId: 'HOSP-005', ward: 'Iso-Unit 1', roomNumber: 'ISO-102', type: 'Isolation', status: 'Available', patientId: null, ventilator: true, oxygen: true },
        { id: 'BED-503', hospitalId: 'HOSP-005', ward: 'ICU-South', roomNumber: 'S-201', type: 'ICU', status: 'Available', patientId: null, ventilator: true, oxygen: true },
        { id: 'BED-504', hospitalId: 'HOSP-005', ward: 'Gen-River', roomNumber: '108', type: 'General', status: 'Occupied', patientId: 'PAT-012', ventilator: false, oxygen: true },
        { id: 'BED-505', hospitalId: 'HOSP-005', ward: 'Peds-South', roomNumber: 'P-104', type: 'Pediatric', status: 'Available', patientId: null, ventilator: false, oxygen: true },
        { id: 'BED-506', hospitalId: 'HOSP-005', ward: 'Private-River', roomNumber: '410', type: 'Private', status: 'Available', patientId: null, ventilator: false, oxygen: true }
      ],

      doctors: [
        {
          id: 'DOC-001',
          name: 'Dr. Arjun Patel',
          specialty: 'Emergency Medicine',
          hospitalId: 'HOSP-001',
          availability: 'On Duty',
          shift: 'Morning (07:00 - 15:00)',
          dutyDays: 'Mon - Fri',
          phone: '+1 (555) 210-1101',
          email: 'a.patel@metrocentral.demo',
          maxPatients: 5,
          experienceYears: 11
        },
        {
          id: 'DOC-002',
          name: 'Dr. Claire Beaumont',
          specialty: 'Trauma Surgery',
          hospitalId: 'HOSP-001',
          availability: 'Available',
          shift: 'Evening (15:00 - 23:00)',
          dutyDays: 'Tue - Sat',
          phone: '+1 (555) 210-1102',
          email: 'c.beaumont@metrocentral.demo',
          maxPatients: 4,
          experienceYears: 14
        },
        {
          id: 'DOC-003',
          name: 'Dr. Kenneth Ross',
          specialty: 'Cardiology',
          hospitalId: 'HOSP-002',
          availability: 'On Duty',
          shift: 'Morning (07:00 - 15:00)',
          dutyDays: 'Mon - Fri',
          phone: '+1 (555) 340-1201',
          email: 'k.ross@stjudecoastal.demo',
          maxPatients: 5,
          experienceYears: 16
        },
        {
          id: 'DOC-004',
          name: 'Dr. Nadia Al-Mansoor',
          specialty: 'Internal Medicine',
          hospitalId: 'HOSP-002',
          availability: 'Available',
          shift: 'Night (23:00 - 07:00)',
          dutyDays: 'Wed - Sun',
          phone: '+1 (555) 340-1202',
          email: 'n.almansoor@stjudecoastal.demo',
          maxPatients: 6,
          experienceYears: 9
        },
        {
          id: 'DOC-005',
          name: 'Dr. Olivia Harper',
          specialty: 'Pediatrics',
          hospitalId: 'HOSP-003',
          availability: 'On Duty',
          shift: 'Morning (07:00 - 15:00)',
          dutyDays: 'Mon - Fri',
          phone: '+1 (555) 480-1301',
          email: 'o.harper@greenvalley.demo',
          maxPatients: 6,
          experienceYears: 10
        },
        {
          id: 'DOC-006',
          name: 'Dr. Ethan Brooks',
          specialty: 'Orthopedics',
          hospitalId: 'HOSP-003',
          availability: 'Available',
          shift: 'Evening (15:00 - 23:00)',
          dutyDays: 'Mon - Thu',
          phone: '+1 (555) 480-1302',
          email: 'e.brooks@greenvalley.demo',
          maxPatients: 5,
          experienceYears: 8
        },
        {
          id: 'DOC-007',
          name: 'Dr. Mei-Ling Zhou',
          specialty: 'Neurology',
          hospitalId: 'HOSP-004',
          availability: 'In Surgery',
          shift: 'Morning (07:00 - 15:00)',
          dutyDays: 'Mon - Fri',
          phone: '+1 (555) 590-1401',
          email: 'm.zhou@summitcare.demo',
          maxPatients: 4,
          experienceYears: 15
        },
        {
          id: 'DOC-008',
          name: 'Dr. Mateo Silva',
          specialty: 'Emergency Medicine',
          hospitalId: 'HOSP-004',
          availability: 'On Duty',
          shift: 'On-Call 24h Rotation',
          dutyDays: 'Thu - Mon',
          phone: '+1 (555) 590-1402',
          email: 'm.silva@summitcare.demo',
          maxPatients: 5,
          experienceYears: 7
        },
        {
          id: 'DOC-009',
          name: 'Dr. Fatima Hassan',
          specialty: 'Pulmonology',
          hospitalId: 'HOSP-005',
          availability: 'On Duty',
          shift: 'Morning (07:00 - 15:00)',
          dutyDays: 'Mon - Fri',
          phone: '+1 (555) 670-1501',
          email: 'f.hassan@mercyriverside.demo',
          maxPatients: 5,
          experienceYears: 12
        },
        {
          id: 'DOC-010',
          name: 'Dr. Lucas Meyer',
          specialty: 'Infectious Disease',
          hospitalId: 'HOSP-005',
          availability: 'On Leave',
          shift: 'Evening (15:00 - 23:00)',
          dutyDays: 'Tue - Sat',
          phone: '+1 (555) 670-1502',
          email: 'l.meyer@mercyriverside.demo',
          maxPatients: 5,
          experienceYears: 13
        }
      ],

      staff: [
        {
          id: 'STF-001',
          name: 'Sarah Jenkins',
          role: 'Nurse',
          department: 'ICU Nursing',
          hospitalId: 'HOSP-002',
          shift: 'Morning (07:00 - 15:00)',
          status: 'Active',
          phone: '+1 (555) 340-2001',
          salary: 78500,
          bonus: 4200,
          overtimeHours: 18,
          overtimeRate: 54,
          insurancePlan: 'Platinum Family PPO',
          insuranceStatus: 'Active',
          paidLeaveTotal: 20,
          paidLeaveUsed: 6,
          sickLeaveTotal: 12,
          sickLeaveUsed: 2,
          wellnessEnrolled: true,
          certifications: [
            { name: 'ACLS Advanced Cardiac', issuer: 'AHA', expiry: daysFromToday(240), status: 'Valid' },
            { name: 'CCRN Critical Care', issuer: 'AACN', expiry: daysFromToday(42), status: 'Expiring Soon' }
          ]
        },
        {
          id: 'STF-002',
          name: 'Daniel Osei',
          role: 'Nurse',
          department: 'Emergency Triage',
          hospitalId: 'HOSP-001',
          shift: 'Night (23:00 - 07:00)',
          status: 'Active',
          phone: '+1 (555) 210-2002',
          salary: 74000,
          bonus: 3500,
          overtimeHours: 24,
          overtimeRate: 52,
          insurancePlan: 'Gold Comprehensive',
          insuranceStatus: 'Active',
          paidLeaveTotal: 20,
          paidLeaveUsed: 8,
          sickLeaveTotal: 12,
          sickLeaveUsed: 4,
          wellnessEnrolled: true,
          certifications: [
            { name: 'TNCC Trauma Nursing', issuer: 'ENA', expiry: daysFromToday(310), status: 'Valid' },
            { name: 'BLS Healthcare Provider', issuer: 'AHA', expiry: daysFromToday(180), status: 'Valid' }
          ]
        },
        {
          id: 'STF-003',
          name: 'Priya Nair',
          role: 'Pharmacist',
          department: 'Clinical Pharmacy',
          hospitalId: 'HOSP-003',
          shift: 'Morning (07:00 - 15:00)',
          status: 'Active',
          phone: '+1 (555) 480-2003',
          salary: 118000,
          bonus: 6500,
          overtimeHours: 10,
          overtimeRate: 78,
          insurancePlan: 'Platinum Family PPO',
          insuranceStatus: 'Active',
          paidLeaveTotal: 22,
          paidLeaveUsed: 5,
          sickLeaveTotal: 12,
          sickLeaveUsed: 1,
          wellnessEnrolled: true,
          certifications: [
            { name: 'Board Certified Pharmacotherapy', issuer: 'BPS', expiry: daysFromToday(420), status: 'Valid' }
          ]
        },
        {
          id: 'STF-004',
          name: 'Kevin Morales',
          role: 'Lab Technician',
          department: 'Diagnostic Pathology',
          hospitalId: 'HOSP-001',
          shift: 'Evening (15:00 - 23:00)',
          status: 'Active',
          phone: '+1 (555) 210-2004',
          salary: 62000,
          bonus: 2400,
          overtimeHours: 14,
          overtimeRate: 44,
          insurancePlan: 'Silver Health Plus',
          insuranceStatus: 'Active',
          paidLeaveTotal: 18,
          paidLeaveUsed: 7,
          sickLeaveTotal: 10,
          sickLeaveUsed: 3,
          wellnessEnrolled: false,
          certifications: [
            { name: 'ASCP Medical Lab Tech', issuer: 'ASCP', expiry: daysFromToday(290), status: 'Valid' }
          ]
        },
        {
          id: 'STF-005',
          name: 'Hannah Lindqvist',
          role: 'Radiology Technician',
          department: 'Emergency Imaging',
          hospitalId: 'HOSP-004',
          shift: 'Morning (07:00 - 15:00)',
          status: 'Active',
          phone: '+1 (555) 590-2005',
          salary: 69500,
          bonus: 3000,
          overtimeHours: 20,
          overtimeRate: 48,
          insurancePlan: 'Gold Comprehensive',
          insuranceStatus: 'Active',
          paidLeaveTotal: 18,
          paidLeaveUsed: 4,
          sickLeaveTotal: 10,
          sickLeaveUsed: 1,
          wellnessEnrolled: true,
          certifications: [
            { name: 'ARRT CT & Trauma Imaging', issuer: 'ARRT', expiry: daysFromToday(35), status: 'Expiring Soon' }
          ]
        },
        {
          id: 'STF-006',
          name: 'Rohan Deshmukh',
          role: 'Pharmacist',
          department: 'Emergency Dispensary',
          hospitalId: 'HOSP-004',
          shift: 'Evening (15:00 - 23:00)',
          status: 'Active',
          phone: '+1 (555) 590-2006',
          salary: 112000,
          bonus: 5000,
          overtimeHours: 16,
          overtimeRate: 74,
          insurancePlan: 'Gold Comprehensive',
          insuranceStatus: 'Active',
          paidLeaveTotal: 22,
          paidLeaveUsed: 9,
          sickLeaveTotal: 12,
          sickLeaveUsed: 2,
          wellnessEnrolled: true,
          certifications: [
            { name: 'Emergency Toxicology Cert', issuer: 'ASHP', expiry: daysFromToday(195), status: 'Valid' }
          ]
        },
        {
          id: 'STF-007',
          name: 'Grace Mensah',
          role: 'Nurse',
          department: 'Isolation Care',
          hospitalId: 'HOSP-005',
          shift: 'Morning (07:00 - 15:00)',
          status: 'On Leave',
          phone: '+1 (555) 670-2007',
          salary: 76000,
          bonus: 3800,
          overtimeHours: 12,
          overtimeRate: 53,
          insurancePlan: 'Platinum Family PPO',
          insuranceStatus: 'Active',
          paidLeaveTotal: 20,
          paidLeaveUsed: 11,
          sickLeaveTotal: 12,
          sickLeaveUsed: 3,
          wellnessEnrolled: true,
          certifications: [
            { name: 'Infection Control Specialist', issuer: 'CBIC', expiry: daysFromToday(365), status: 'Valid' }
          ]
        },
        {
          id: 'STF-008',
          name: 'Liam Gallagher',
          role: 'Biomedical Technician',
          department: 'Ventilator & ICU Support',
          hospitalId: 'HOSP-005',
          shift: 'On-Call',
          status: 'Active',
          phone: '+1 (555) 670-2008',
          salary: 66000,
          bonus: 2800,
          overtimeHours: 22,
          overtimeRate: 46,
          insurancePlan: 'Silver Health Plus',
          insuranceStatus: 'Active',
          paidLeaveTotal: 18,
          paidLeaveUsed: 3,
          sickLeaveTotal: 10,
          sickLeaveUsed: 0,
          wellnessEnrolled: false,
          certifications: [
            { name: 'CBET Biomedical Equipment', issuer: 'AAMI', expiry: daysFromToday(510), status: 'Valid' }
          ]
        }
      ],

      leaveRequests: [
        {
          id: 'LV-001',
          staffId: 'STF-001',
          staffName: 'Sarah Jenkins',
          hospitalId: 'HOSP-002',
          type: 'Paid Leave',
          startDate: daysFromToday(10),
          endDate: daysFromToday(13),
          days: 4,
          reason: 'Family travel and scheduled rest',
          status: 'Pending',
          submittedAt: daysFromToday(-2)
        },
        {
          id: 'LV-002',
          staffId: 'STF-004',
          staffName: 'Kevin Morales',
          hospitalId: 'HOSP-001',
          type: 'Sick Leave',
          startDate: daysFromToday(2),
          endDate: daysFromToday(3),
          days: 2,
          reason: 'Dental surgery recovery',
          status: 'Pending',
          submittedAt: daysFromToday(-1)
        },
        {
          id: 'LV-003',
          staffId: 'STF-007',
          staffName: 'Grace Mensah',
          hospitalId: 'HOSP-005',
          type: 'Paid Leave',
          startDate: daysFromToday(-2),
          endDate: daysFromToday(2),
          days: 5,
          reason: 'Annual leave rotation',
          status: 'Approved',
          submittedAt: daysFromToday(-14)
        }
      ],

      assistanceRequests: [
        {
          id: 'AST-001',
          staffId: 'STF-002',
          staffName: 'Daniel Osei',
          category: 'Emergency Commute & Shift Support',
          amount: 450,
          description: 'Emergency night-shift transport reimbursement during storm alert.',
          status: 'Approved',
          date: daysFromToday(-5)
        },
        {
          id: 'AST-002',
          staffId: 'STF-005',
          staffName: 'Hannah Lindqvist',
          category: 'Wellness & Burnout Counseling Grant',
          amount: 600,
          description: 'Mental wellness retreat and ergonomic physical therapy stipend.',
          status: 'Pending',
          date: daysFromToday(-1)
        }
      ],

      ambulances: [
        {
          id: 'AMB-001',
          unitCode: 'EMS-101',
          plate: 'MED-4821',
          type: 'ALS',
          hospitalId: 'HOSP-001',
          driverName: 'Carlos Mendez',
          driverPhone: '+1 (555) 210-8001',
          driverLicense: 'EMT-P-90214',
          status: 'On-the-Way',
          pickupLocation: '7th Ave & Market St (Multi-Vehicle Collision)',
          destinationHospitalId: 'HOSP-001',
          assignedPatientId: 'PAT-002',
          etaMinutes: 6,
          simX: 36,
          simY: 54,
          targetX: 48,
          targetY: 46,
          fuelPct: 84
        },
        {
          id: 'AMB-002',
          unitCode: 'EMS-102',
          plate: 'MED-4822',
          type: 'ICU',
          hospitalId: 'HOSP-001',
          driverName: 'Victor Reyes',
          driverPhone: '+1 (555) 210-8002',
          driverLicense: 'EMT-P-77120',
          status: 'Available',
          pickupLocation: 'Base Bay — Metro Central',
          destinationHospitalId: 'HOSP-001',
          assignedPatientId: null,
          etaMinutes: 0,
          simX: 49,
          simY: 47,
          targetX: 49,
          targetY: 47,
          fuelPct: 96
        },
        {
          id: 'AMB-003',
          unitCode: 'EMS-201',
          plate: 'MED-5190',
          type: 'ALS',
          hospitalId: 'HOSP-002',
          driverName: 'Tasha Williams',
          driverPhone: '+1 (555) 340-8003',
          driverLicense: 'EMT-P-61409',
          status: 'Available',
          pickupLocation: 'Base Bay — St. Jude Coastal',
          destinationHospitalId: 'HOSP-002',
          assignedPatientId: null,
          etaMinutes: 0,
          simX: 77,
          simY: 33,
          targetX: 77,
          targetY: 33,
          fuelPct: 91
        },
        {
          id: 'AMB-004',
          unitCode: 'EMS-202',
          plate: 'MED-5191',
          type: 'BLS',
          hospitalId: 'HOSP-002',
          driverName: 'Owen Gallagher',
          driverPhone: '+1 (555) 340-8004',
          driverLicense: 'EMT-B-44812',
          status: 'Dispatched',
          pickupLocation: 'Harbor Pier 14 — Acute Chest Pain',
          destinationHospitalId: 'HOSP-002',
          assignedPatientId: 'PAT-004',
          etaMinutes: 11,
          simX: 88,
          simY: 52,
          targetX: 78,
          targetY: 32,
          fuelPct: 73
        },
        {
          id: 'AMB-005',
          unitCode: 'EMS-301',
          plate: 'MED-6044',
          type: 'Neonatal',
          hospitalId: 'HOSP-003',
          driverName: 'Aisha Bakari',
          driverPhone: '+1 (555) 480-8005',
          driverLicense: 'EMT-N-55918',
          status: 'Available',
          pickupLocation: 'Base Bay — Green Valley',
          destinationHospitalId: 'HOSP-003',
          assignedPatientId: null,
          etaMinutes: 0,
          simX: 31,
          simY: 23,
          targetX: 31,
          targetY: 23,
          fuelPct: 94
        },
        {
          id: 'AMB-006',
          unitCode: 'EMS-302',
          plate: 'MED-6045',
          type: 'BLS',
          hospitalId: 'HOSP-003',
          driverName: 'Derek Cho',
          driverPhone: '+1 (555) 480-8006',
          driverLicense: 'EMT-B-39102',
          status: 'Maintenance',
          pickupLocation: 'Fleet Service Garage — Brake & Oxygen Check',
          destinationHospitalId: 'HOSP-003',
          assignedPatientId: null,
          etaMinutes: 0,
          simX: 26,
          simY: 18,
          targetX: 26,
          targetY: 18,
          fuelPct: 50
        },
        {
          id: 'AMB-007',
          unitCode: 'EMS-401',
          plate: 'MED-7210',
          type: 'ICU',
          hospitalId: 'HOSP-004',
          driverName: 'Nina Petrova',
          driverPhone: '+1 (555) 590-8007',
          driverLicense: 'EMT-P-88341',
          status: 'On-the-Way',
          pickupLocation: 'Westside Expressway Exit 9 — Head Trauma',
          destinationHospitalId: 'HOSP-004',
          assignedPatientId: 'PAT-009',
          etaMinutes: 5,
          simX: 10,
          simY: 50,
          targetX: 18,
          targetY: 66,
          fuelPct: 68
        },
        {
          id: 'AMB-008',
          unitCode: 'EMS-501',
          plate: 'MED-8305',
          type: 'ALS',
          hospitalId: 'HOSP-005',
          driverName: 'Samuel Grant',
          driverPhone: '+1 (555) 670-8008',
          driverLicense: 'EMT-P-71904',
          status: 'Available',
          pickupLocation: 'Base Bay — Mercy Riverside',
          destinationHospitalId: 'HOSP-005',
          assignedPatientId: null,
          etaMinutes: 0,
          simX: 71,
          simY: 77,
          targetX: 71,
          targetY: 77,
          fuelPct: 89
        }
      ],

      ambulanceTrips: [
        {
          id: 'TRP-001',
          ambulanceId: 'AMB-002',
          unitCode: 'EMS-102',
          driverName: 'Victor Reyes',
          patientName: 'Robert Holloway',
          pickup: 'Central Bus Terminal, Gate 4',
          destinationHospitalId: 'HOSP-001',
          distanceKm: 6.4,
          durationMin: 12,
          completedAt: daysFromToday(-1) + ' 14:22',
          notes: 'Oxygen stabilized en route; ICU handoff completed.'
        },
        {
          id: 'TRP-002',
          ambulanceId: 'AMB-005',
          unitCode: 'EMS-301',
          driverName: 'Aisha Bakari',
          patientName: 'Maya Lin',
          pickup: 'Oakridge Community Clinic',
          destinationHospitalId: 'HOSP-003',
          distanceKm: 11.2,
          durationMin: 18,
          completedAt: daysFromToday(-1) + ' 09:45',
          notes: 'Pediatric respiratory transfer to PICU.'
        },
        {
          id: 'TRP-003',
          ambulanceId: 'AMB-008',
          unitCode: 'EMS-501',
          driverName: 'Samuel Grant',
          patientName: 'Arthur Pendelton',
          pickup: 'Southbridge Senior Residence',
          destinationHospitalId: 'HOSP-005',
          distanceKm: 8.1,
          durationMin: 15,
          completedAt: daysFromToday(-2) + ' 20:10',
          notes: 'Isolation precautions maintained throughout transit.'
        }
      ],

      medicines: [
        { id: 'MED-001', name: 'Epinephrine 1mg/mL Auto-Injector', category: 'Emergency', hospitalId: 'HOSP-001', quantity: 145, minThreshold: 50, unit: 'vials', batch: 'EPI-26A', expiryDate: daysFromToday(320) },
        { id: 'MED-002', name: 'Norepinephrine Bitartrate 4mg', category: 'Cardiac', hospitalId: 'HOSP-001', quantity: 22, minThreshold: 35, unit: 'ampoules', batch: 'NOR-19C', expiryDate: daysFromToday(190) },
        { id: 'MED-003', name: 'Normal Saline 0.9% IV Bag 1000mL', category: 'IV Fluid', hospitalId: 'HOSP-001', quantity: 420, minThreshold: 120, unit: 'bags', batch: 'NSL-88B', expiryDate: daysFromToday(410) },
        { id: 'MED-004', name: 'Amiodarone HCl 150mg/3mL', category: 'Cardiac', hospitalId: 'HOSP-002', quantity: 18, minThreshold: 30, unit: 'vials', batch: 'AMD-44K', expiryDate: daysFromToday(28) },
        { id: 'MED-005', name: 'Heparin Sodium 5000 IU', category: 'Cardiac', hospitalId: 'HOSP-002', quantity: 185, minThreshold: 60, unit: 'vials', batch: 'HEP-52M', expiryDate: daysFromToday(260) },
        { id: 'MED-006', name: 'Albuterol Nebulizer Solution 2.5mg', category: 'Respiratory', hospitalId: 'HOSP-003', quantity: 210, minThreshold: 50, unit: 'ampoules', batch: 'ALB-11P', expiryDate: daysFromToday(340) },
        { id: 'MED-007', name: 'Pediatric Acetaminophen IV 10mg/mL', category: 'Pediatric', hospitalId: 'HOSP-003', quantity: 16, minThreshold: 40, unit: 'bottles', batch: 'PAC-09X', expiryDate: daysFromToday(150) },
        { id: 'MED-008', name: 'Ceftriaxone Sodium 1g Injection', category: 'Antibiotic', hospitalId: 'HOSP-003', quantity: 140, minThreshold: 45, unit: 'vials', batch: 'CEF-71R', expiryDate: daysFromToday(19) },
        { id: 'MED-009', name: 'Mannitol 20% IV Infusion 250mL', category: 'Emergency', hospitalId: 'HOSP-004', quantity: 14, minThreshold: 30, unit: 'bags', batch: 'MAN-63D', expiryDate: daysFromToday(215) },
        { id: 'MED-010', name: 'Morphine Sulfate 10mg/mL', category: 'Analgesic', hospitalId: 'HOSP-004', quantity: 95, minThreshold: 35, unit: 'ampoules', batch: 'MOR-29T', expiryDate: daysFromToday(280) },
        { id: 'MED-011', name: 'Silver Sulfadiazine 1% Burn Cream', category: 'Emergency', hospitalId: 'HOSP-004', quantity: 64, minThreshold: 25, unit: 'jars', batch: 'SSD-14V', expiryDate: daysFromToday(-8) },
        { id: 'MED-012', name: 'Remdesivir Lyophilized 100mg', category: 'Antibiotic', hospitalId: 'HOSP-005', quantity: 88, minThreshold: 30, unit: 'vials', batch: 'REM-33Z', expiryDate: daysFromToday(230) },
        { id: 'MED-013', name: 'Dexamethasone 4mg/mL Injection', category: 'Respiratory', hospitalId: 'HOSP-005', quantity: 19, minThreshold: 40, unit: 'vials', batch: 'DEX-40Q', expiryDate: daysFromToday(42) },
        { id: 'MED-014', name: 'Ringer Lactate IV Solution 500mL', category: 'IV Fluid', hospitalId: 'HOSP-005', quantity: 310, minThreshold: 100, unit: 'bags', batch: 'RLI-90W', expiryDate: daysFromToday(390) },
        { id: 'MED-015', name: 'Tranexamic Acid 1000mg/10mL', category: 'Emergency', hospitalId: 'HOSP-002', quantity: 112, minThreshold: 30, unit: 'ampoules', batch: 'TXA-77H', expiryDate: daysFromToday(305) }
      ],

      medicineTransfers: [
        {
          id: 'MTR-001',
          medicineName: 'Epinephrine 1mg/mL Auto-Injector',
          fromHospitalId: 'HOSP-001',
          toHospitalId: 'HOSP-004',
          quantity: 25,
          unit: 'vials',
          transferredBy: 'Priya Nair',
          date: daysFromToday(-1) + ' 11:30',
          reason: 'Emergency trauma surge replenishment'
        }
      ],

      patients: [
        {
          id: 'PAT-001',
          name: 'Robert Holloway',
          age: 64,
          gender: 'Male',
          phone: '+1 (555) 901-1101',
          diagnosis: 'Acute Respiratory Distress Syndrome (ARDS)',
          severity: 'Critical',
          hospitalId: 'HOSP-001',
          doctorId: 'DOC-001',
          bedId: 'BED-101',
          ambulanceRequired: true,
          status: 'Admitted',
          admittedAt: daysFromToday(-2)
        },
        {
          id: 'PAT-002',
          name: 'Elena Rostova',
          age: 31,
          gender: 'Female',
          phone: '+1 (555) 901-1102',
          diagnosis: 'Multi-Trauma Blunt Chest Injury',
          severity: 'Critical',
          hospitalId: 'HOSP-001',
          doctorId: 'DOC-002',
          bedId: 'BED-103',
          ambulanceRequired: true,
          status: 'Admitted',
          admittedAt: daysFromToday(0)
        },
        {
          id: 'PAT-003',
          name: 'James Kowalski',
          age: 49,
          gender: 'Male',
          phone: '+1 (555) 901-1103',
          diagnosis: 'Severe Dehydration & Post-Op Monitoring',
          severity: 'Moderate',
          hospitalId: 'HOSP-001',
          doctorId: 'DOC-001',
          bedId: 'BED-105',
          ambulanceRequired: false,
          status: 'Under Observation',
          admittedAt: daysFromToday(-3)
        },
        {
          id: 'PAT-004',
          name: 'Margaret Chen',
          age: 72,
          gender: 'Female',
          phone: '+1 (555) 901-1104',
          diagnosis: 'ST-Elevation Myocardial Infarction (STEMI)',
          severity: 'Critical',
          hospitalId: 'HOSP-002',
          doctorId: 'DOC-003',
          bedId: 'BED-201',
          ambulanceRequired: true,
          status: 'Admitted',
          admittedAt: daysFromToday(0)
        },
        {
          id: 'PAT-005',
          name: 'Devon Carter',
          age: 42,
          gender: 'Male',
          phone: '+1 (555) 901-1105',
          diagnosis: 'Hypertensive Urgency',
          severity: 'Moderate',
          hospitalId: 'HOSP-002',
          doctorId: 'DOC-004',
          bedId: 'BED-204',
          ambulanceRequired: false,
          status: 'Admitted',
          admittedAt: daysFromToday(-1)
        },
        {
          id: 'PAT-006',
          name: 'Maya Lin',
          age: 6,
          gender: 'Female',
          phone: '+1 (555) 901-1106',
          diagnosis: 'Status Asthmaticus (Pediatric)',
          severity: 'High',
          hospitalId: 'HOSP-003',
          doctorId: 'DOC-005',
          bedId: 'BED-301',
          ambulanceRequired: true,
          status: 'Admitted',
          admittedAt: daysFromToday(-1)
        },
        {
          id: 'PAT-007',
          name: 'Trevor Vance',
          age: 37,
          gender: 'Male',
          phone: '+1 (555) 901-1107',
          diagnosis: 'Tibial Fracture — Orthopedic Stabilization',
          severity: 'Low',
          hospitalId: 'HOSP-003',
          doctorId: 'DOC-006',
          bedId: 'BED-303',
          ambulanceRequired: false,
          status: 'Under Observation',
          admittedAt: daysFromToday(-2)
        },
        {
          id: 'PAT-008',
          name: 'Sophia Morales',
          age: 29,
          gender: 'Female',
          phone: '+1 (555) 901-1108',
          diagnosis: 'Post-Surgical Recovery & Pain Management',
          severity: 'Low',
          hospitalId: 'HOSP-003',
          doctorId: 'DOC-005',
          bedId: 'BED-306',
          ambulanceRequired: false,
          status: 'Admitted',
          admittedAt: daysFromToday(-1)
        },
        {
          id: 'PAT-009',
          name: 'Darius Stone',
          age: 55,
          gender: 'Male',
          phone: '+1 (555) 901-1109',
          diagnosis: 'Acute Ischemic Stroke — Neuro ICU',
          severity: 'Critical',
          hospitalId: 'HOSP-004',
          doctorId: 'DOC-007',
          bedId: 'BED-401',
          ambulanceRequired: true,
          status: 'Admitted',
          admittedAt: daysFromToday(0)
        },
        {
          id: 'PAT-010',
          name: 'Chloe Ramirez',
          age: 24,
          gender: 'Female',
          phone: '+1 (555) 901-1110',
          diagnosis: '2nd Degree Thermal Burns (18% TBSA)',
          severity: 'High',
          hospitalId: 'HOSP-004',
          doctorId: 'DOC-008',
          bedId: 'BED-402',
          ambulanceRequired: true,
          status: 'Admitted',
          admittedAt: daysFromToday(0)
        },
        {
          id: 'PAT-011',
          name: 'Arthur Pendelton',
          age: 78,
          gender: 'Male',
          phone: '+1 (555) 901-1111',
          diagnosis: 'Severe Viral Pneumonia — Negative Pressure Isolation',
          severity: 'High',
          hospitalId: 'HOSP-005',
          doctorId: 'DOC-009',
          bedId: 'BED-501',
          ambulanceRequired: true,
          status: 'Admitted',
          admittedAt: daysFromToday(-2)
        },
        {
          id: 'PAT-012',
          name: 'Nora Lindholm',
          age: 51,
          gender: 'Female',
          phone: '+1 (555) 901-1112',
          diagnosis: 'Community-Acquired Pneumonia',
          severity: 'Moderate',
          hospitalId: 'HOSP-005',
          doctorId: 'DOC-009',
          bedId: 'BED-504',
          ambulanceRequired: false,
          status: 'Under Observation',
          admittedAt: daysFromToday(-1)
        }
      ],

      patientTransfers: [
        {
          id: 'PTR-001',
          patientId: 'PAT-009',
          patientName: 'Darius Stone',
          fromHospitalId: 'HOSP-003',
          toHospitalId: 'HOSP-004',
          fromBedId: 'BED-305',
          toBedId: 'BED-401',
          reason: 'Required Level I Neuro-ICU thrombectomy specialist',
          ambulanceUsed: 'EMS-401',
          date: daysFromToday(0) + ' 08:15',
          status: 'Completed'
        },
        {
          id: 'PTR-002',
          patientId: 'PAT-011',
          patientName: 'Arthur Pendelton',
          fromHospitalId: 'HOSP-001',
          toHospitalId: 'HOSP-005',
          fromBedId: 'BED-107',
          toBedId: 'BED-501',
          reason: 'Transferred to dedicated negative-pressure Isolation Unit',
          ambulanceUsed: 'EMS-501',
          date: daysFromToday(-2) + ' 19:40',
          status: 'Completed'
        }
      ],

      activityLog: [
        { id: 'ACT-1', time: 'Just now', category: 'Emergency', message: 'EMS-101 (Carlos Mendez) en route to Metro Central Medical Center — ETA 6 min (Simulated).' },
        { id: 'ACT-2', time: '14 mins ago', category: 'Pharmacy', message: 'Low stock alert triggered for Norepinephrine Bitartrate at Metro Central (22 ampoules left).' },
        { id: 'ACT-3', time: '38 mins ago', category: 'Transfer', message: 'Patient Darius Stone transferred to Summit Care Neuro-ICU (BED-401).' },
        { id: 'ACT-4', time: '1 hr ago', category: 'Staff', message: 'Sarah Jenkins submitted a 4-day Paid Leave request awaiting admin approval.' },
        { id: 'ACT-5', time: '2 hrs ago', category: 'Bed', message: 'BED-202 at St. Jude Coastal marked Reserved for incoming cardiac referral.' }
      ]
    };
  }

  let stateCache = null;

  function load() {
    if (stateCache) return stateCache;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        stateCache = JSON.parse(raw);
        // Ensure any missing top-level collections exist
        const seed = buildSeedData();
        Object.keys(seed).forEach((k) => {
          if (stateCache[k] === undefined) stateCache[k] = seed[k];
        });
        return stateCache;
      }
    } catch (err) {
      console.warn('MHMS LocalStorage load error, falling back to demo seed:', err);
    }
    stateCache = buildSeedData();
    save();
    return stateCache;
  }

  function save() {
    if (!stateCache) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateCache));
    } catch (err) {
      console.error('MHMS LocalStorage save error:', err);
    }
  }

  function resetDemoData() {
    stateCache = buildSeedData();
    save();
    return stateCache;
  }

  function generateId(prefix, list) {
    let maxNum = 0;
    (list || []).forEach((item) => {
      const match = String(item.id || '').match(/(\d+)$/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return `${prefix}-${String(maxNum + 1).padStart(3, '0')}`;
  }

  function logActivity(category, message) {
    const state = load();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    state.activityLog.unshift({
      id: 'ACT-' + Date.now(),
      time: timeStr,
      category,
      message
    });
    if (state.activityLog.length > 30) {
      state.activityLog.length = 30;
    }
    save();
  }

  // Demonstration Triage Priority Score (1 - 100)
  // Clearly labeled in UI as a basic demonstration formula, not clinical advice.
  function calculateDemoPriority(patient) {
    const severityBase = {
      Critical: 80,
      High: 60,
      Moderate: 35,
      Low: 15
    };
    let score = severityBase[patient.severity] || 20;
    if (patient.ambulanceRequired) score += 10;
    const age = Number(patient.age) || 0;
    if (age >= 65 || (age > 0 && age <= 10)) score += 6;
    if (patient.status === 'In Transit') score += 4;
    if (patient.status === 'Discharged') score = 5;
    return Math.min(100, Math.max(1, score));
  }

  function getHospitalName(hospitalId) {
    if (!hospitalId || hospitalId === 'ALL') return 'All Hospitals';
    const h = load().hospitals.find((x) => x.id === hospitalId);
    return h ? h.name : 'Unknown Hospital';
  }

  function getHospitalCode(hospitalId) {
    const h = load().hospitals.find((x) => x.id === hospitalId);
    return h ? h.code : '—';
  }

  function getDoctorName(doctorId) {
    if (!doctorId) return 'Unassigned';
    const d = load().doctors.find((x) => x.id === doctorId);
    return d ? d.name : 'Unassigned';
  }

  function getPatientName(patientId) {
    if (!patientId) return '—';
    const p = load().patients.find((x) => x.id === patientId);
    return p ? p.name : '—';
  }

  function getBedLabel(bedId) {
    if (!bedId) return 'Unassigned';
    const b = load().beds.find((x) => x.id === bedId);
    return b ? `${b.id} (${b.type} • ${b.roomNumber})` : 'Unassigned';
  }

  function getMedicineStatus(med) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(med.expiryDate + 'T00:00:00');
    const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
    const isExpired = diffDays < 0;
    const isExpiringSoon = !isExpired && diffDays <= 60;
    const isLowStock = Number(med.quantity) <= Number(med.minThreshold);
    return { diffDays, isExpired, isExpiringSoon, isLowStock };
  }

  window.MHMS.Data = {
    STORAGE_KEY,
    SESSION_KEY,
    load,
    save,
    resetDemoData,
    generateId,
    logActivity,
    calculateDemoPriority,
    getHospitalName,
    getHospitalCode,
    getDoctorName,
    getPatientName,
    getBedLabel,
    getMedicineStatus
  };
})();
