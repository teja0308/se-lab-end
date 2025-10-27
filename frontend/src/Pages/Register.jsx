import axios from "axios";
import React, { useContext, useState } from "react";
import { toast } from "react-toastify";
import { Context } from "../main";
import { Link, Navigate, useNavigate } from "react-router-dom";

const Register = () => {
  const { isAuthenticated, setIsAuthenticated } = useContext(Context);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nic, setNic] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Patient");
  const [doctorDepartment, setDoctorDepartment] = useState("General");
  const [specialty, setSpecialty] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [medicalLicense, setMedicalLicense] = useState("");
  const [clinicAffiliation, setClinicAffiliation] = useState("");
  const [consultationFees, setConsultationFees] = useState("");
  const [bio, setBio] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const navigateTo = useNavigate();

  const handleRegistration = async (e) => {
    e.preventDefault();
    console.log("=== FRONTEND REGISTRATION STARTED ===");
    console.log("Form data:", { firstName, lastName, email, phone, nic, dob, gender, password: password ? "***provided***" : "missing" });
    
    // Client-side validation
    if (phone.length !== 11 || !/^\d+$/.test(phone)) {
      toast.error("Phone number must be exactly 11 digits!");
      return;
    }
    if (nic.length !== 13 || !/^\d+$/.test(nic)) {
      toast.error("NIC must be exactly 13 digits!");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters!");
      return;
    }

    try {
      console.log("Sending request to backend...");
      const requestData = {
        firstName, lastName, email, phone, nic, dob, gender, password, role
      };

      if (role === "Doctor") {
        requestData.doctorDepartment = doctorDepartment;
        requestData.specialty=specialty;
        requestData.qualifications=qualifications;
        requestData.medicalLicense=medicalLicense;
        requestData.clinicAffiliation=clinicAffiliation;
        requestData.consultationFees=consultationFees;
        requestData.bio=bio;
        requestData.yearsOfExperience=yearsOfExperience;
      }

        const response = await axios.post(
          "http://localhost:4000/api/v1/user/register",
        requestData,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      
      console.log("Registration successful:", response.data);
      toast.success(response.data.message);
      navigateTo("/login");
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setNic("");
      setDob("");
      setGender("");
      setPassword("");
    } catch (error) {
      console.log("Registration error:", error);
      console.log("Error response:", error.response?.data);
      toast.error(error.response?.data?.message || "Registration failed");
    }
  };

  if (isAuthenticated) {
    return <Navigate to={"/"} />;
  }

  return (
    <>
      <div className="container form-component register-form">
        <h2>Sign Up</h2>
        <p>Please Sign Up To Continue</p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Placeat culpa
          voluptas expedita itaque ex, totam ad quod error?
        </p>
        <form onSubmit={handleRegistration}>
          <select 
            value={role} 
            onChange={(e) => setRole(e.target.value)}
            style={{ padding: '12px', marginBottom: '10px', borderRadius: '5px', border: '1px solid #ddd', width: '100%' }}
          >
            <option value="Patient">Student (Patient)</option>
            <option value="Doctor">Doctor</option>
            <option value="Admin">Admin</option>
          </select>
          {role === "Doctor" && (
          <div>
            <select 
              value={doctorDepartment} 
              onChange={(e) => setDoctorDepartment(e.target.value)}
              style={{ padding: '12px', marginBottom: '10px', borderRadius: '5px', border: '1px solid #ddd', width: '100%' }}
            >
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="Dermatology">Dermatology</option>
              <option value="Oncology">Oncology</option>
              <option value="General">General Medicine</option>
            </select>
            <input
                type="text"
                placeholder="Specialty"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
              />
              <textarea
                placeholder="Qualifications (JSON format: [{degree, institution, year, country}])"
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                rows={3}
              />
              <textarea
                placeholder="Medical License (JSON format)"
                value={medicalLicense}
                onChange={(e) => setMedicalLicense(e.target.value)}
                rows={3}
              />
              <textarea
                placeholder="Clinic Affiliation (JSON format)"
                value={clinicAffiliation}
                onChange={(e) => setClinicAffiliation(e.target.value)}
                rows={3}
              />
              <input
                type="number"
                placeholder="Consultation Fees"
                value={consultationFees}
                onChange={(e) => setConsultationFees(e.target.value)}
              />
              <textarea
                placeholder="Bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
              />
              <input
                type="number"
                placeholder="Years of Experience"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
              />
            </div>
          )}
          <div>
            <input
              type="text"
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="text"
              placeholder="Mobile Number (11 digits)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              maxLength="11"
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="NIC (13 digits)"
              value={nic}
              onChange={(e) => setNic(e.target.value)}
              maxLength="13"
            />
            <input
              type={"date"}
              placeholder="Date of Birth"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>
          <div>
            <select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div
            style={{
              gap: "10px",
              justifyContent: "flex-end",
              flexDirection: "row",
            }}
          >
            <p style={{ marginBottom: 0 }}>Already Registered?</p>
            <Link
              to={"/login"}
              style={{ textDecoration: "none", color: "#271776ca" }}
            >
              Login Now
            </Link>
          </div>
          <div style={{ justifyContent: "center", alignItems: "center" }}>
            <button type="submit">Register</button>
          </div>
        </form>
      </div>
    </>
  );
};

export default Register;
