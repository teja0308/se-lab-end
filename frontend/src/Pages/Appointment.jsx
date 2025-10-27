import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Context } from "../main";
import { useNavigate } from "react-router-dom";
import Hero from "../components/Hero";

const Appointment = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nic, setNic] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [hasVisited, setHasVisited] = useState(false);
  const [address, setAddress] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState("");

  const { isAuthenticated, user } = useContext(Context);
  const navigate = useNavigate();

  // Fetch doctor list
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/user/doctors",
          { withCredentials: true }
        );
        setDoctors(data.doctors);
      } catch (error) {
        console.error("Error fetching doctors:", error);
        toast.error("Could not fetch doctors.");
      }
    };
    fetchDoctors();
  }, []);

  // Prefill form for patient user
  useEffect(() => {
    if (isAuthenticated && user.role === "Patient") {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
      setNic(user.nic || "");
      setDob(user.dob ? user.dob.substring(0, 10) : "");
      setGender(user.gender || "");
    }
  }, [isAuthenticated, user]);

  // Handle form submit
  const handleAppointment = async (e) => {
    e.preventDefault();
    try {
      if (!selectedDoctor) {
        toast.error("Please select a valid doctor.");
        return;
      }
    
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/appointment/post",
        {
          firstName,
          lastName,
          email,
          phone,
          nic,
          dob,
          gender,
          appointment_date: appointmentDate,
          department: selectedDoctor.doctorDepartment,
          doctor_firstName: selectedDoctor.firstName,
          doctor_lastName: selectedDoctor.lastName,
          hasVisited,
          address,
          doctorId: selectedDoctor._id,
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );

      // ✅ Success toast visible
      toast.success(data.message || "Appointment booked successfully!");

      // Redirect after short delay for better UX
      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      console.error("Appointment booking error:", error);
      toast.error(error.response?.data?.message || "An error occurred.");
    }
  };

  return (
    <>
      <Hero
        title={"Schedule Your Appointment | ZeeCare Medical Institute"}
        imageUrl={"/signin.png"}
      />
      <section className="appointment">
        <div className="container">
          <h2>Book Appointment</h2>
          <form onSubmit={handleAppointment} className="appointment-form">
            {/* Personal Information Section */}
            <div>
              <input
                type="text"
                placeholder="First Name *"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Last Name *"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>

            <div>
              <input
                type="email"
                placeholder="Email Address *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div>
              <input
                type="text"
                placeholder="NIC Number *"
                value={nic}
                onChange={(e) => setNic(e.target.value)}
                required
              />
              <input
                type="date"
                placeholder="Date of Birth *"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
              />
            </div>

            <div>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
              >
                <option value="">Select Gender *</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>

              <input
                type="date"
                placeholder="Preferred Appointment Date *"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            {/* Doctor Selection Section */}
            <div>
              <select
                value={selectedDoctor ? selectedDoctor._id : ""}
                onChange={(e) => {
                  const doctorId = e.target.value;
                  const doctor = doctors.find((d) => d._id === doctorId);
                  setSelectedDoctor(doctor);
                }}
                required
              >
                <option value="">Select Doctor *</option>
                {doctors.map((doc) => (
                  <option value={doc._id} key={doc._id}>
                    {`Dr. ${doc.firstName} ${doc.lastName} - ${doc.doctorDepartment}`}
                  </option>
                ))}
              </select>
            </div>

            {/* Address Section */}
            <textarea
              rows="4"
              placeholder="Complete Address *"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />

            {/* Submit Button */}
            <div>
              <button type="submit" className="form-btn">
                📅 Book Appointment
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
};

export default Appointment;