import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { Context } from "../main";
import { useNavigate } from "react-router-dom";

const PatientDashboard = () => {
  const { user, isAuthenticated } = useContext(Context);
  const navigate = useNavigate();
  const [emrs, setEmrs] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState("appointments");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Debug information
  console.log("PatientDashboard render - isAuthenticated:", isAuthenticated, "user:", user, "loading:", loading, "error:", error);

  useEffect(() => {
    console.log("PatientDashboard useEffect - isAuthenticated:", isAuthenticated, "user:", user);
    
    if (!isAuthenticated) {
      console.log("Not authenticated, redirecting to login");
      navigate("/login");
      return;
    }

    if (user?.role !== "Patient") {
      console.log("Not a patient, redirecting to home");
      navigate("/");
      return;
    }

    console.log("Patient authenticated, fetching data...");

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log("Fetching patient data...");
        
        // Fetch EMRs
        const emrResponse = await axios.get("http://localhost:4000/api/v1/emr/patient/emrs", {
          withCredentials: true,
        });
        console.log("EMRs fetched:", emrResponse.data.emrs);
        setEmrs(emrResponse.data.emrs || []);

        // Fetch Appointments
        const appointmentResponse = await axios.get("http://localhost:4000/api/v1/appointment/patient/appointments", {
          withCredentials: true,
        });
        console.log("Appointments fetched:", appointmentResponse.data.appointments);
        console.log("First appointment structure:", appointmentResponse.data.appointments[0]);
        setAppointments(appointmentResponse.data.appointments || []);

      } catch (error) {
        console.error("Error fetching patient data:", error);
        setError("Failed to fetch data: " + (error.response?.data?.message || error.message));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, user, navigate]);

  const cancelAppointment = async (appointmentId) => {
    if (window.confirm("Are you sure you want to cancel this appointment?")) {
      try {
        await axios.put(
          `http://localhost:4000/api/v1/appointment/cancel/${appointmentId}`,
          {},
          { withCredentials: true }
        );
        
        // Refresh appointments after cancellation
        const response = await axios.get("http://localhost:4000/api/v1/appointment/patient/appointments", {
          withCredentials: true,
        });
        setAppointments(response.data.appointments || []);
        
        alert("Appointment cancelled successfully!");
      } catch (error) {
        console.error("Error cancelling appointment:", error);
        alert("Error cancelling appointment: " + (error.response?.data?.message || error.message));
      }
    }
  };

  // Always show something - even if there are issues
  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
      padding: "20px"
    }}>
      {/* Debug info - always visible */}
      <div style={{ 
        background: "#f0f0f0", 
        padding: "15px", 
        marginBottom: "20px", 
        borderRadius: "8px",
        fontSize: "14px",
        color: "#333",
        border: "2px solid #ddd"
      }}>
      </div>
      
      <div style={{ 
        maxWidth: "1200px", 
        margin: "0 auto",
        background: "white",
        borderRadius: "20px",
        boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
        overflow: "hidden"
      }}>
        {/* Header */}
        <div style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          padding: "30px",
          textAlign: "center"
        }}>
          <h1 style={{ 
            margin: "0 0 10px 0", 
            fontSize: "2.5rem",
            fontWeight: "700",
            textShadow: "0 2px 4px rgba(0,0,0,0.3)"
          }}>
            👤 Patient Dashboard
          </h1>
          <p style={{ 
            margin: "0", 
            fontSize: "1.2rem",
            opacity: "0.9"
          }}>
            Welcome, {user?.firstName || "User"} {user?.lastName || ""}
          </p>
        </div>

        {/* Navigation Tabs */}
        <div style={{ 
          padding: "0 30px",
          background: "white",
          borderBottom: "1px solid #e0e0e0"
        }}>
          <div style={{ display: "flex", gap: "0" }}>
            <button
              onClick={() => setActiveTab("appointments")}
              style={{
                padding: "15px 30px",
                backgroundColor: activeTab === "appointments" ? "#1976d2" : "transparent",
                color: activeTab === "appointments" ? "white" : "#666",
                border: "none",
                cursor: "pointer",
                fontSize: "1.1rem",
                fontWeight: "600",
                borderRadius: "10px 10px 0 0",
                transition: "all 0.3s ease",
                borderBottom: activeTab === "appointments" ? "3px solid #1976d2" : "3px solid transparent"
              }}
            >
              📅 My Appointments ({appointments.length})
            </button>
            <button
              onClick={() => setActiveTab("emrs")}
              style={{
                padding: "15px 30px",
                backgroundColor: activeTab === "emrs" ? "#1976d2" : "transparent",
                color: activeTab === "emrs" ? "white" : "#666",
                border: "none",
                cursor: "pointer",
                fontSize: "1.1rem",
                fontWeight: "600",
                borderRadius: "10px 10px 0 0",
                transition: "all 0.3s ease",
                borderBottom: activeTab === "emrs" ? "3px solid #1976d2" : "3px solid transparent"
              }}
            >
              📋 Medical Records ({emrs.length})
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div style={{ padding: "30px" }}>
          {loading ? (
            <div style={{
              textAlign: "center",
              padding: "60px 20px",
              background: "#f8f9fa",
              borderRadius: "15px",
              border: "2px dashed #ddd"
            }}>
              <div style={{ fontSize: "4rem", marginBottom: "20px" }}>⏳</div>
              <h3 style={{ color: "#666", margin: "0 0 10px 0" }}>Loading...</h3>
              <p style={{ color: "#888", margin: "0" }}>Please wait while we fetch your data.</p>
            </div>
          ) : error ? (
            <div style={{
              textAlign: "center",
              padding: "60px 20px",
              background: "#ffebee",
              borderRadius: "15px",
              border: "2px solid #f44336"
            }}>
              <div style={{ fontSize: "4rem", marginBottom: "20px" }}>⚠️</div>
              <h3 style={{ color: "#c62828", margin: "0 0 10px 0" }}>Error Loading Data</h3>
              <p style={{ color: "#d32f2f", margin: "0 0 20px 0" }}>{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#1976d2",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer"
                }}
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {activeTab === "appointments" && (
                <div>
                  <h2 style={{ 
                    margin: "0 0 30px 0", 
                    color: "#333",
                    fontSize: "1.8rem",
                    fontWeight: "600"
                  }}>
                    📅 My Appointments
                  </h2>
                  {appointments.length === 0 ? (
                    <div style={{
                      textAlign: "center",
                      padding: "60px 20px",
                      background: "#f8f9fa",
                      borderRadius: "15px",
                      border: "2px dashed #ddd"
                    }}>
                      <div style={{ fontSize: "4rem", marginBottom: "20px" }}>📅</div>
                      <h3 style={{ color: "#666", margin: "0 0 10px 0" }}>No Appointments Found</h3>
                      <p style={{ color: "#888", margin: "0" }}>You haven't booked any appointments yet.</p>
                    </div>
                  ) : (
                    <div style={{ 
                      display: "grid", 
                      gap: "20px",
                      gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))"
                    }}>
                      {appointments.map((appointment) => (
                        <div
                          key={appointment._id}
                          style={{
                            background: "white",
                            border: "1px solid #e0e0e0",
                            borderRadius: "15px",
                            padding: "25px",
                            boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
                            transition: "transform 0.2s ease, box-shadow 0.2s ease",
                            borderLeft: `5px solid ${
                              appointment.status === "Accepted" ? "#4caf50" : 
                              appointment.status === "Rejected" ? "#f44336" : 
                              appointment.status === "Cancelled" ? "#9e9e9e" : "#ff9800"
                            }`
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-2px)";
                            e.currentTarget.style.boxShadow = "0 8px 25px rgba(0,0,0,0.15)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.boxShadow = "0 5px 15px rgba(0,0,0,0.08)";
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
                            <div style={{
                              width: "50px",
                              height: "50px",
                              borderRadius: "50%",
                              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "white",
                              fontSize: "1.2rem",
                              fontWeight: "bold",
                              marginRight: "15px"
                            }}>
                              {(appointment.doctorId?.firstName || appointment.doctor?.firstName || "D").charAt(0)}{(appointment.doctorId?.lastName || appointment.doctor?.lastName || "R").charAt(0)}
                            </div>
                            <div>
                              <h3 style={{ margin: "0 0 5px 0", color: "#333", fontSize: "1.3rem" }}>
                                Dr. {appointment.doctorId?.firstName || appointment.doctor?.firstName || "Unknown"} {appointment.doctorId?.lastName || appointment.doctor?.lastName || "Doctor"}
                              </h3>
                              <p style={{ margin: "0", color: "#666", fontSize: "0.9rem" }}>
                                {appointment.doctorId?.doctorDepartment || appointment.department || "Unknown Department"}
                              </p>
                            </div>
                          </div>

                          <div style={{ marginBottom: "20px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                              <span style={{ color: "#666", fontWeight: "500" }}>📅 Date:</span>
                              <span style={{ color: "#333" }}>{appointment.appointment_date}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                              <span style={{ color: "#666", fontWeight: "500" }}>🏥 Department:</span>
                              <span style={{ color: "#333" }}>{appointment.department}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <span style={{ color: "#666", fontWeight: "500" }}>Status:</span>
                              <span style={{
                                padding: "5px 15px",
                                borderRadius: "20px",
                                fontSize: "0.9rem",
                                fontWeight: "600",
                                backgroundColor: appointment.status === "Accepted" ? "#e8f5e8" : 
                                               appointment.status === "Rejected" ? "#ffebee" : 
                                               appointment.status === "Cancelled" ? "#f5f5f5" : "#fff3e0",
                                color: appointment.status === "Accepted" ? "#2e7d32" : 
                                       appointment.status === "Rejected" ? "#c62828" : 
                                       appointment.status === "Cancelled" ? "#616161" : "#ef6c00"
                              }}>
                                {appointment.status}
                              </span>
                            </div>
                          </div>

                          {appointment.status === "Pending" && (
                            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                              <button
                                onClick={() => cancelAppointment(appointment._id)}
                                style={{
                                  background: "linear-gradient(135deg, #f44336 0%, #d32f2f 100%)",
                                  color: "white",
                                  padding: "10px 20px",
                                  border: "none",
                                  borderRadius: "25px",
                                  cursor: "pointer",
                                  fontSize: "0.9rem",
                                  fontWeight: "600",
                                  boxShadow: "0 3px 10px rgba(244, 67, 54, 0.3)",
                                  transition: "all 0.2s ease"
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.transform = "translateY(-1px)";
                                  e.currentTarget.style.boxShadow = "0 5px 15px rgba(244, 67, 54, 0.4)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.transform = "translateY(0)";
                                  e.currentTarget.style.boxShadow = "0 3px 10px rgba(244, 67, 54, 0.3)";
                                }}
                              >
                                ❌ Cancel Appointment
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "emrs" && (
                <div>
                  <h2 style={{ 
                    margin: "0 0 30px 0", 
                    color: "#333",
                    fontSize: "1.8rem",
                    fontWeight: "600"
                  }}>
                    📋 My Medical Records
                  </h2>
                  {emrs.length === 0 ? (
            <div style={{
              textAlign: "center",
              padding: "60px 20px",
              background: "#f8f9fa",
              borderRadius: "15px",
              border: "2px dashed #ddd"
            }}>
              <div style={{ fontSize: "4rem", marginBottom: "20px" }}>📂</div>
              <h3 style={{ color: "#666", margin: "0 0 10px 0" }}>No Medical Records Found</h3>
              <p style={{ color: "#888", margin: "0" }}>Your medical records will appear here after your doctor creates them.</p>
            </div>
          ) : (
            <div style={{ 
              display: "grid", 
              gap: "20px",
              gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))"
            }}>
              {emrs.map((emr) => (
                <div
                  key={emr._id}
                  style={{
                    background: "white",
                    border: "1px solid #e0e0e0",
                    borderRadius: "15px",
                    padding: "25px",
                    boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
                    borderLeft: "5px solid #1976d2"
                  }}
                >
                  <div style={{ marginBottom: "20px" }}>
                    <h3 style={{ margin: "0 0 5px 0", color: "#333", fontSize: "1.3rem" }}>
                              Visit on {new Date(emr.appointmentId?.appointment_date).toLocaleDateString()}
                    </h3>
                    <p style={{ margin: "0", color: "#666", fontSize: "0.9rem" }}>
                              Dr. {emr.doctorId?.firstName || "Unknown"} {emr.doctorId?.lastName || "Doctor"} ({emr.doctorId?.doctorDepartment || "Unknown Department"})
                    </p>
                  </div>

                  <div style={{ marginBottom: "15px" }}>
                    <span style={{ color: "#666", fontWeight: "500", fontSize: "0.9rem" }}>🩺 Chief Complaint:</span>
                    <p style={{ margin: "5px 0 0 0", color: "#333", fontSize: "1rem" }}>
                      {emr.chiefComplaint}
                    </p>
                  </div>
                  <div style={{ marginBottom: "15px" }}>
                    <span style={{ color: "#666", fontWeight: "500", fontSize: "0.9rem" }}>🔍 Diagnosis:</span>
                    <p style={{ margin: "5px 0 0 0", color: "#333", fontSize: "1rem" }}>
                      {emr.diagnosis}
                    </p>
                  </div>
                  <div style={{ marginBottom: "15px" }}>
                    <span style={{ color: "#666", fontWeight: "500", fontSize: "0.9rem" }}>💊 Treatment:</span>
                    <p style={{ margin: "5px 0 0 0", color: "#333", fontSize: "1rem" }}>
                      {emr.treatment}
                    </p>
                  </div>
                </div>
              ))}
            </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;