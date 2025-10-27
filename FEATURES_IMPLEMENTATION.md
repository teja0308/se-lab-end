# Extended Hospital Management System Features

This document describes the new features added to the MERN Stack Hospital Management System.

## Table of Contents
1. [Extended Doctor Registration](#extended-doctor-registration)
2. [Comprehensive EMR System](#comprehensive-emr-system)
3. [Encryption and Security](#encryption-and-security)
4. [Offline Storage](#offline-storage)
5. [Audit Logging](#audit-logging)
6. [Backup and Recovery](#backup-and-recovery)

---

## Extended Doctor Registration

### Features
- **Detailed Doctor Profiles** including:
  - Personal Information (name, email, phone, NIC, DOB, gender)
  - Specialty and Qualifications (degree, institution, year, country)
  - Medical License (license number, issuing authority, issue/expiry dates, verification status)
  - Clinic Affiliation (name, address, phone, email)
  - Consultation Fees
  - Bio and Years of Experience
  - Working Hours and Availability Schedule

### Implementation
- Updated `backend/models/userSchema.js` with `doctorProfile` field
- Extended `backend/controller/userController.js` to handle detailed profile data
- Support for both online and offline doctor registration

---

## Comprehensive EMR System

### New EMR Fields

#### Patient Identifiers
- NHS Number
- Medical Record Number
- Insurance Number

#### Medical History
- Past Surgery (procedure, date, notes)
- Chronic Conditions (condition, diagnosis date, status, notes)
- Family History
- Social History

#### Allergies
- Allergen
- Reaction
- Severity (Mild, Moderate, Severe, Life-threatening)
- Notes

#### Enhanced Vital Signs
- Blood Pressure
- Heart Rate
- Temperature
- Respiratory Rate
- Oxygen Saturation
- Weight, Height, BMI

#### Lab Results
- Test Name
- Test Date
- Results
- Normal Range
- Notes

#### Treatment Plan
- Short-term
- Long-term
- Rehabilitation

#### Enhanced Medications
- Name, Dosage, Frequency, Duration
- Route of administration
- Start and End Dates
- Notes

#### Follow-up Schedule
- Follow-up Date
- Purpose
- Status (Scheduled, Completed, Cancelled, No-show)

#### Visit Notes
- Assessment
- Plan
- Patient Instructions
- Provider Notes

### Data Integrity Features
- Created By tracking
- Last Modified By tracking
- Version control
- Soft delete capability
- Timestamps

### Implementation
- Extended `backend/models/emrSchema.js` with all new fields
- Updated `backend/controller/emrController.js` to handle extended data
- Added indexes for better query performance

---

## Encryption and Security

### Features
- **AES-256-GCM Encryption** for sensitive data
- **PBKDF2 Key Derivation** (100,000 iterations)
- **Data Integrity Verification** using SHA-256 checksums
- **Secure Key Management**

### Implementation
- `backend/utils/encryption.js` provides:
  - `encrypt()` - Encrypt data using AES-256-GCM
  - `decrypt()` - Decrypt encrypted data
  - `hash()` - One-way hashing for sensitive data
  - `generateChecksum()` - Generate data integrity checksums
  - `verifyChecksum()` - Verify data integrity
  - `generateEncryptionKey()` - Generate random encryption keys

### Configuration
- Encryption key stored in `ENCRYPTION_SECRET` environment variable
- Supports custom passwords for additional security layers

---

## Offline Storage

### Features
- **Encrypted Local Storage** for offline access
- **Automatic Indexing** for fast retrieval
- **Version Control** for data history
- **Automatic Cleanup** of old records

### Implementation
- `backend/utils/offlineStorage.js` provides:
  - `storeOffline()` - Store encrypted data locally
  - `retrieveOffline()` - Retrieve decrypted data
  - `listOfflineRecords()` - List all offline records
  - `deleteOfflineRecord()` - Delete offline records
  - `cleanupOldRecords()` - Automatic cleanup

### Storage Structure
```
backend/data/offline_storage/
├── EMR_<id>_<timestamp>.enc      # Encrypted EMR files
├── index_EMR.json                 # Index for fast lookup
└── ...
```

---

## Audit Logging

### Features
- **Complete Activity Tracking** for all EMR operations
- **User Action Logging** (CREATE, UPDATE, DELETE, VIEW, ACCESS)
- **IP Address and User Agent Tracking**
- **Change Tracking** with old/new values
- **Timestamp Tracking**

### Implementation
- `backend/models/auditLogSchema.js` - Audit log schema
- `backend/middlewares/auditLog.js` - Audit middleware
  - `auditEMRAction()` - Log specific actions
  - `withAuditLog()` - Middleware factory

### Logged Information
- Entity Type (EMR, Appointment, User, Patient)
- Entity ID
- Action Type
- User ID and Role
- IP Address and User Agent
- Timestamp
- Changes (old/new values)

---

## Backup and Recovery

### Features
- **Encrypted Backups** of EMR data
- **Automatic Checksum Verification**
- **Backup Retention** with expiry dates
- **Restoration Capability**
- **Multiple Backup Types** (Full, Incremental, Specific entity)

### Implementation
- `backend/models/backupSchema.js` - Backup schema
- `backend/controller/backupController.js` - Backup operations
  - `createEMRBackup()` - Create encrypted backup
  - `restoreEMRBackup()` - Restore from backup
  - `listBackups()` - List all backups
  - `getBackupDetails()` - Get backup details
  - `deleteBackup()` - Delete backup

### Backup Features
- Encrypted file storage
- Checksum verification
- Metadata tracking
- Auto-expiry based on retention period
- Manual and automatic backups

---

## Role-Based Access Control

### Security Features
- **Role-Based Access** (Patient, Doctor, Admin)
- **Token-Based Authentication** (JWT)
- **Secure Cookie Management**
- **Role-Based Route Protection**

### Implementation
- Enhanced `backend/middlewares/auth.js` with role validation
- Middleware checks user role before allowing access
- Different tokens for different roles (patientToken, doctorToken, adminToken)

---

## API Endpoints

### EMR Endpoints
- `POST /api/v1/emr/doctor/emr` - Create EMR (Doctor only)
- `GET /api/v1/emr/doctor/appointments` - Get doctor appointments
- `GET /api/v1/emr/doctor/emrs` - Get doctor's EMRs
- `GET /api/v1/emr/patient/emrs` - Get patient's EMRs
- `GET /api/v1/emr/:id` - Get EMR by ID
- `PUT /api/v1/emr/doctor/emr/:id` - Update EMR (Doctor only)
- `PUT /api/v1/emr/doctor/appointment/:id/status` - Update appointment status

### Backup Endpoints
- `POST /api/v1/backup/create` - Create backup (Admin only)
- `POST /api/v1/backup/restore/:id` - Restore from backup (Admin only)
- `GET /api/v1/backup/list` - List all backups (Admin only)
- `GET /api/v1/backup/:id` - Get backup details (Admin only)
- `DELETE /api/v1/backup/:id` - Delete backup (Admin only)

### Doctor Registration Endpoints
- `POST /api/v1/user/doctor/addnew` - Add new doctor with extended profile (Admin only)
- `POST /api/v1/user/register` - Universal registration (supports detailed doctor profile)
- `GET /api/v1/user/doctors` - Get all doctors

---

## Data Privacy and Compliance

### Features
- **Encryption at Rest** - All sensitive data encrypted before storage
- **Encryption in Transit** - HTTPS recommended
- **Audit Trails** - Complete activity logging
- **Data Integrity** - Checksum verification
- **Access Control** - Role-based access
- **Secure Deletion** - Soft delete with tracking

### GDPR/HIPAA Compliance
- User consent tracking
- Right to access
- Right to deletion
- Data portability
- Breach notification support

---

## Configuration

### Environment Variables
```env
# Existing variables
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/myDatabase
JWT_SECRET_KEY=your_secret_key
JWT_EXPIRES=7d
COOKIE_EXPIRES=7

# New encryption variable
ENCRYPTION_SECRET=your_encryption_secret_key
```

### Setup Instructions

1. **Install Dependencies**
```bash
cd backend
npm install
```

2. **Configure Environment**
- Set up `ENCRYPTION_SECRET` in `backend/config/config.env`
- Generate a secure 64-character hex string for encryption

3. **Run Migrations**
- The schemas will be automatically created when the application starts

4. **Create Storage Directories**
```bash
mkdir -p backend/data/offline_storage
mkdir -p backend/data/backups
```

---

## Future Enhancements

1. **Automated Backup Scheduling** - Cron jobs for regular backups
2. **Cloud Storage Integration** - AWS S3, Azure Blob, etc.
3. **Multi-Factor Authentication** - Enhanced security
4. **Real-time Notifications** - WebSocket integration
5. **Advanced Analytics** - Reporting and analytics dashboard
6. **API Rate Limiting** - Prevent abuse
7. **Data Archiving** - Long-term storage strategy

---

## Testing

### Test EMR Creation
```javascript
POST /api/v1/emr/doctor/emr
{
  "appointmentId": "...",
  "chiefComplaint": "...",
  "historyOfPresentIllness": "...",
  "physicalExamination": "...",
  "diagnosis": {
    "primary": "...",
    "secondary": ["..."],
    "icd10": "..."
  },
  "treatment": "...",
  "medications": [...],
  "vitalSigns": {...},
  "allergies": [...],
  "labResults": [...]
}
```

### Test Doctor Registration
```javascript
POST /api/v1/user/doctor/addnew
{
  "firstName": "...",
  "lastName": "...",
  "email": "...",
  "phone": "...",
  "nic": "...",
  "dob": "...",
  "gender": "...",
  "password": "...",
  "doctorDepartment": "...",
  "specialty": "...",
  "qualifications": [...],
  "medicalLicense": {...},
  "consultationFees": 500,
  "docAvatar": <file>
}
```

---

## Security Best Practices

1. **Change Default Passwords** - Use strong, unique passwords
2. **Rotate Encryption Keys** - Periodically update encryption secrets
3. **Enable HTTPS** - Use SSL/TLS for production
4. **Regular Backups** - Schedule regular encrypted backups
5. **Monitor Audit Logs** - Review logs regularly for suspicious activity
6. **Update Dependencies** - Keep all packages up to date
7. **Access Control** - Implement principle of least privilege
8. **Data Minimization** - Only store necessary data

---

## Support

For issues, questions, or contributions, please contact the development team.
