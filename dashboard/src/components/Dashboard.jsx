import React, { useContext, useEffect, useState } from "react";
import { Context } from "../main";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { GoCheckCircleFill } from "react-icons/go";
import { AiFillCloseCircle } from "react-icons/ai";
import ComplaintManagement from "./ComplaintManagement";

const Dashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [activeTab, setActiveTab] = useState("complaints");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/appointment/getall",
          { withCredentials: true }
        );
        setAppointments(data.appointments || []);
      } catch (error) {
        setAppointments([]);
      }
    };

    const fetchDoctors = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/user/doctors",
          { withCredentials: true }
        );
        setDoctors(data.doctors || []);
      } catch (error) {
        setDoctors([]);
      }
    };

    fetchAppointments();
    fetchDoctors();
  }, []);

  const deleteDoctor = async (doctorId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this doctor? This action cannot be undone."
      )
    ) {
      try {
        await axios.delete(
          `http://localhost:4000/api/v1/user/doctor/${doctorId}`,
          { withCredentials: true }
        );
        toast.success("Doctor deleted successfully!");
        // Refresh list
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/user/doctors",
          { withCredentials: true }
        );
        setDoctors(data.doctors);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to delete doctor"
        );
      }
    }
  };

  const { isAuthenticated, admin } = useContext(Context);
  if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }

  return (
    <>
      <section className="dashboard page">
        {/* Header */}
        <div className="banner">
          <div className="firstBox">
            <div className="content">
              <div>
                <p>Hello,</p>
                <h5>
                  {admin && `${admin.firstName} ${admin.lastName}`}{" "}
                </h5>
              </div>
              <p>
                Welcome to the admin dashboard. Manage appointments and
                complaints efficiently.
              </p>
            </div>
          </div>
          <div className="secondBox">
            <p>Total Appointments</p>
            <h3>{appointments.length}</h3>
          </div>
          <div className="thirdBox">
            <p>Registered Doctors</p>
            <h3>{doctors.length}</h3>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          style={{
            padding: "0 10px",
            background: "white",
            borderBottom: "1px solid #e0e0e0",
            overflowX: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "0",
              minWidth: "fit-content",
              flexWrap: "nowrap",
            }}
          >
            <button
              onClick={() => setActiveTab("appointments")}
              style={{
                padding: "12px 20px",
                backgroundColor:
                  activeTab === "appointments" ? "#1976d2" : "transparent",
                color: activeTab === "appointments" ? "white" : "#666",
                border: "none",
                cursor: "pointer",
                fontSize: "0.9rem",
                fontWeight: "600",
                borderRadius: "8px 8px 0 0",
                transition: "all 0.3s ease",
                borderBottom:
                  activeTab === "appointments"
                    ? "3px solid #1976d2"
                    : "3px solid transparent",
                whiteSpace: "nowrap",
                minWidth: "fit-content",
              }}
            >
              📅 Appointments ({appointments.length})
            </button>
            <button
              onClick={() => setActiveTab("complaints")}
              style={{
                padding: "12px 20px",
                backgroundColor:
                  activeTab === "complaints" ? "#1976d2" : "transparent",
                color: activeTab === "complaints" ? "white" : "#666",
                border: "none",
                cursor: "pointer",
                fontSize: "0.9rem",
                fontWeight: "600",
                borderRadius: "8px 8px 0 0",
                transition: "all 0.3s ease",
                borderBottom:
                  activeTab === "complaints"
                    ? "3px solid #1976d2"
                    : "3px solid transparent",
                whiteSpace: "nowrap",
                minWidth: "fit-content",
              }}
            >
              📋 Complaints
            </button>
            <button
              onClick={() => setActiveTab("doctors")}
              style={{
                padding: "12px 20px",
                backgroundColor:
                  activeTab === "doctors" ? "#1976d2" : "transparent",
                color: activeTab === "doctors" ? "white" : "#666",
                border: "none",
                cursor: "pointer",
                fontSize: "0.9rem",
                fontWeight: "600",
                borderRadius: "8px 8px 0 0",
                transition: "all 0.3s ease",
                borderBottom:
                  activeTab === "doctors"
                    ? "3px solid #1976d2"
                    : "3px solid transparent",
                whiteSpace: "nowrap",
                minWidth: "fit-content",
              }}
            >
              👨‍⚕️ Doctors ({doctors.length})
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div
          style={{
            padding: "10px",
            maxWidth: "100%",
            overflowX: "auto",
          }}
        >
          {/* Appointments Tab */}
          {activeTab === "appointments" && (
            <div className="banner">
              <h5>Appointments</h5>
              <div style={{ overflowX: "auto" }}>
                <table style={{ minWidth: "600px", width: "100%" }}>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Date</th>
                      <th>Doctor</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th>Visited</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments && appointments.length > 0 ? (
                      appointments.map((appointment) => (
                        <tr key={appointment._id}>
                          <td>{`${appointment.firstName} ${appointment.lastName}`}</td>
                          <td>
                            {appointment.appointment_date.substring(0, 16)}
                          </td>
                          <td>{`${appointment.doctor.firstName} ${appointment.doctor.lastName}`}</td>
                          <td>{appointment.department}</td>
                          <td>
                            <span
                              className={
                                appointment.status === "Pending"
                                  ? "value-pending"
                                  : appointment.status === "Accepted"
                                  ? "value-accepted"
                                  : "value-rejected"
                              }
                            >
                              {appointment.status}
                            </span>
                          </td>
                          <td>
                            {appointment.hasVisited === true ? (
                              <GoCheckCircleFill className="green" />
                            ) : (
                              <AiFillCloseCircle className="red" />
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" style={{ textAlign: "center" }}>
                          No Appointments Found!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Complaints Tab */}
          {activeTab === "complaints" && <ComplaintManagement />}

          {/* Doctors Tab */}
          {activeTab === "doctors" && (
            <div className="banner">
              <h5>Doctors Management</h5>
              <div
                style={{
                  background: "white",
                  borderRadius: "15px",
                  boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                }}
              >
                {doctors && doctors.length > 0 ? (
                  <div style={{ overflowX: "auto" }}>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        minWidth: "600px",
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#f8f9fa" }}>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>Department</th>
                          <th>Gender</th>
                          <th style={{ textAlign: "center" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {doctors.map((doctor) => (
                          <tr
                            key={doctor._id}
                            style={{ borderBottom: "1px solid #f0f0f0" }}
                          >
                            <td>
                              <div
                                style={{
                                  fontWeight: "600",
                                  color: "#333",
                                  fontSize: "14px",
                                }}
                              >
                                {doctor.firstName} {doctor.lastName}
                              </div>
                            </td>
                            <td style={{ color: "#666", fontSize: "14px" }}>
                              {doctor.email}
                            </td>
                            <td style={{ color: "#666", fontSize: "14px" }}>
                              {doctor.phone}
                            </td>
                            <td>
                              <span
                                style={{
                                  padding: "4px 10px",
                                  borderRadius: "15px",
                                  fontSize: "11px",
                                  fontWeight: "600",
                                  backgroundColor: "#e3f2fd",
                                  color: "#1976d2",
                                  display: "inline-block",
                                }}
                              >
                                {doctor.doctorDepartment}
                              </span>
                            </td>
                            <td style={{ color: "#666", fontSize: "14px" }}>
                              {doctor.gender}
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <button
                                onClick={() => deleteDoctor(doctor._id)}
                                style={{
                                  padding: "6px 12px",
                                  backgroundColor: "#f44336",
                                  color: "white",
                                  border: "none",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                  fontSize: "12px",
                                  fontWeight: "500",
                                  transition: "background-color 0.2s",
                                }}
                                onMouseOver={(e) =>
                                  (e.target.style.backgroundColor = "#d32f2f")
                                }
                                onMouseOut={(e) =>
                                  (e.target.style.backgroundColor = "#f44336")
                                }
                              >
                                🗑️ Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "50px" }}>
                    <div style={{ fontSize: "4rem", marginBottom: "20px" }}>
                      👨‍⚕️
                    </div>
                    <h3 style={{ color: "#666", marginBottom: "10px" }}>
                      No Doctors Found
                    </h3>
                    <p style={{ color: "#888" }}>
                      No doctors are currently registered in the system.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default Dashboard;
