import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Context } from "../main";
import { useNavigate } from "react-router-dom";

const Appointment = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nic, setNic] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [department, setDepartment] = useState("");
  const [doctor, setDoctor] = useState("");
  const [hasVisited, setHasVisited] = useState(false);
  const [address, setAddress] = useState("");

  const [doctors, setDoctors] = useState([]);
  const { isAuthenticated, user } = useContext(Context);
  const navigate = useNavigate();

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

  useEffect(() => {
    if (isAuthenticated && user.role === "Patient") {
      setFirstName(user.firstName);
      setLastName(user.lastName);
      setEmail(user.email);
      setPhone(user.phone);
      setNic(user.nic);
      setDob(user.dob.substring(0, 10));
      setGender(user.gender);
    }
  }, [isAuthenticated, user]);

  const handleAppointment = async (e) => {
    e.preventDefault();
    try {
      const selectedDoctor = doctors.find(
        (doc) => `${doc.firstName} ${doc.lastName}` === doctor
      );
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
          department,
          doctor_firstName: selectedDoctor.firstName,
          doctor_lastName: selectedDoctor.lastName,
          hasVisited,
          address,
          doctorId: selectedDoctor._id,
          patientId: user._id,
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      toast.success(data.message);
      navigate("/login"); // Or to a confirmation page
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred.");
    }
  };

  const handleDepartmentChange = (e) => {
    const selectedDepartment = e.target.value;
    setDepartment(selectedDepartment);
    setDoctor(""); // Reset doctor when department changes
  };

  const availableDoctors = department
    ? doctors.filter((doc) => doc.doctorDepartment === department)
    : [];

  return (
    <section className="appointment">
      <div className="container">
        <h2>Book Appointment</h2>
        <form onSubmit={handleAppointment}>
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
              type="number"
              placeholder="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="NIC"
              value={nic}
              onChange={(e) => setNic(e.target.value)}
            />
            <input
              type="date"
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
              type="date"
              placeholder="Appointment Date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
            />
          </div>
          <div>
            <select
              value={department}
              onChange={handleDepartmentChange}
            >
              <option value="">Select Department</option>
              {[...new Set(doctors.map((d) => d.doctorDepartment))].map(
                (dep) => (
                  <option value={dep} key={dep}>
                    {dep}
                  </option>
                )
              )}
            </select>
            <select
              value={doctor}
              onChange={(e) => setDoctor(e.target.value)}
              disabled={!department}
            >
              <option value="">Select Doctor</option>
              {availableDoctors.map((doc) => (
                <option
                  value={`${doc.firstName} ${doc.lastName}`}
                  key={doc._id}
                >
                  {doc.firstName} {doc.lastName}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows="5"
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          ></textarea>
          <button type="submit">Book Appointment</button>
        </form>
      </div>
    </section>
  );
};

export default Appointment;