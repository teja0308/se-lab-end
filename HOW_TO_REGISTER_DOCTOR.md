# How to Register a New Doctor with Detailed Profiles

## 🎯 Where to Register

### **Admin Dashboard** (Primary Method)
**URL**: http://localhost:5174/doctor/addnew

**Access Requirements**:
- You must be logged in as an **Admin**
- Admin authentication required

## 📝 Step-by-Step Instructions

### 1. **Login to Admin Dashboard**
1. Go to http://localhost:5174/login
2. Select role as "Admin"
3. Enter admin credentials
4. Click "Login"

### 2. **Navigate to Doctor Registration**
After logging in:
1. Click on **"Register a New Doctor"** in the sidebar menu
2. Or navigate to: http://localhost:5174/doctor/addnew

### 3. **Fill in Doctor Information**

#### **Basic Information** (Required)
- **First Name**: Doctor's first name
- **Last Name**: Doctor's last name
- **Email**: Valid email address
- **Mobile Number**: 11-digit phone number
- **NIC**: 13-digit National ID Card number
- **Date of Birth**: Select date
- **Gender**: Select Male or Female
- **Password**: At least 8 characters
- **Department**: Select from dropdown (Cardiology, Neurology, etc.)

#### **Profile Picture** (Required)
- Click "Choose File" to upload doctor's photo
- Supported formats: PNG, JPEG, WebP

#### **Extended Profile Information** (Optional but Recommended)
- **Specialty**: Doctor's medical specialty
- **Qualifications**: 
  - JSON format: `[{"degree":"MBBS","institution":"University Name","year":2015,"country":"USA"}]`
  - Example:
    ```json
    [
      {
        "degree": "MBBS",
        "institution": "Harvard Medical School",
        "year": 2015,
        "country": "USA"
      },
      {
        "degree": "MD Cardiology",
        "institution": "Johns Hopkins",
        "year": 2020,
        "country": "USA"
      }
    ]
    ```

- **Medical License**: 
  - JSON format: 
    ```json
    {
      "licenseNumber": "MD-12345",
      "issuingAuthority": "State Medical Board",
      "issueDate": "2020-01-01",
      "expiryDate": "2030-01-01",
      "verified": true
    }
    ```

- **Clinic Affiliation**:
  - JSON format:
    ```json
    {
      "clinicName": "rohith medical clinic",
      "clinicAddress": "kazipet hanmakonda",
      "clinicPhone": "94906382277",
      "clinicEmail": "rohith@clinic.com"
    }
    ```

- **Consultation Fees**: Enter amount (e.g., 500)
- **Bio**: Brief professional biography
- **Years of Experience**: Number of years (e.g., 10)

### 4. **Submit Registration**
1. Click "Register New Doctor" button
2. Wait for confirmation message
3. Doctor will be added to the system

## 📋 JSON Format Examples

### Qualifications Example:
```json
[
  {"degree": "MBBS", "institution": "Harvard", "year": 2015, "country": "USA"},
  {"degree": "MD", "institution": "Johns Hopkins", "year": 2020, "country": "USA"}
]
```

### Medical License Example:
```json
{
  "licenseNumber": "MD-12345",
  "issuingAuthority": "Medical Board",
  "issueDate": "2020-01-01",
  "expiryDate": "2030-01-01",
  "verified": true
}
```

### Clinic Affiliation Example:
```json
{
  "clinicName": "City Hospital",
  "clinicAddress": "123 Main St",
  "clinicPhone": "555-1234",
  "clinicEmail": "info@clinic.com"
}
```

## ✅ After Registration

Once registered, the doctor:
- ✅ Can log in to the system
- ✅ Has a detailed profile with all information
- ✅ Can manage patient appointments
- ✅ Can create and manage EMR records
- ✅ Profile is stored with encryption for security

## 🔒 Security Features

All doctor information is:
- ✅ Encrypted before storage
- ✅ Protected with role-based access
- ✅ Audited with complete activity logs
- ✅ Backed up automatically

## 📞 Support

If you encounter issues:
1. Check that you're logged in as Admin
2. Verify all required fields are filled
3. Ensure JSON format is valid for structured fields
4. Check console for error messages

## 🎯 Quick Access Links

- **Admin Login**: http://localhost:5174/login
- **Doctor Registration**: http://localhost:5174/doctor/addnew
- **Main Dashboard**: http://localhost:5174/

---

**Note**: The detailed profile fields (qualifications, license, etc.) are optional but recommended for complete doctor registration with the extended features.
