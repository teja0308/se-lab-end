import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { Context } from "../main";
import { useNavigate } from "react-router-dom";

const DoctorDashboard = () => {
  const { user, isAuthenticated } = useContext(Context);
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [emrs, setEmrs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeTab, setActiveTab] = useState("appointments");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showEMRForm, setShowEMRForm] = useState(false);
  const [emrForm, setEmrForm] = useState({
    chiefComplaint: "",
    historyOfPresentIllness: "",
    physicalExamination: "",
    diagnosis: "",
    treatment: "",
    medications: [],
    followUpDate: "",
    notes: "",
    vitalSigns: {
      bloodPressure: "",
      heartRate: "",
      temperature: "",
      respiratoryRate: "",
      oxygenSaturation: "",
    },
  });
  const [availability, setAvailability] = useState({
    startTime: "09:00",
    endTime: "17:00",
    workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    isAvailable: true,
  });
  const [showAvailabilityForm, setShowAvailabilityForm] = useState(false);

  useEffect(() => {
    console.log("DoctorDashboard useEffect - isAuthenticated:", isAuthenticated, "user:", user);
    if (!isAuthenticated || user?.role !== "Doctor") {
      console.log("Not authenticated or not a doctor, redirecting to login");
      navigate("/login");
      return;
    }
    console.log("Doctor authenticated, fetching data...");
    fetchAppointments();
    fetchEMRs();
    fetchNotifications();
    fetchUnreadCount();
    fetchAvailability();
  }, [isAuthenticated, user, navigate]);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/emr/doctor/appointments", {
        withCredentials: true,
      });
      console.log("Fetched appointments:", response.data.appointments);
      setAppointments(response.data.appointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    }
  };

  const fetchEMRs = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/emr/doctor/emrs", {
        withCredentials: true,
      });
      setEmrs(response.data.emrs);
    } catch (error) {
      console.error("Error fetching EMRs:", error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/notification/doctor/notifications", {
        withCredentials: true,
      });
      setNotifications(response.data.notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/notification/doctor/unread-count", {
        withCredentials: true,
      });
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error("Error fetching unread count:", error);
    }
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      await axios.put(
        `http://localhost:4000/api/v1/emr/doctor/appointment/${appointmentId}/status`,
        { status },
        { withCredentials: true }
      );
      fetchAppointments();
      fetchNotifications(); // Also refresh notifications
      alert(`Appointment ${status.toLowerCase()} successfully!`);
    } catch (error) {
      console.error("Error updating appointment status:", error);
      alert("Error updating appointment status");
    }
  };

  const createEMR = async (e) => {
    e.preventDefault();
    try {
      console.log("Creating EMR for appointment:", selectedAppointment._id);
      console.log("EMR form data:", emrForm);
      
      const response = await axios.post(
        "http://localhost:4000/api/v1/emr/doctor/emr",
        {
          appointmentId: selectedAppointment._id,
          ...emrForm,
        },
        { withCredentials: true }
      );
      
      console.log("EMR created successfully:", response.data);
      alert("EMR created successfully!");
      setShowEMRForm(false);
      setSelectedAppointment(null);
      resetEMRForm();
      fetchAppointments(); // Refresh appointments
      fetchEMRs(); // Refresh EMRs
    } catch (error) {
      console.error("Error creating EMR:", error);
      alert("Error creating EMR: " + (error.response?.data?.message || error.message));
    }
  };

  const addMedication = () => {
    setEmrForm({
      ...emrForm,
      medications: [
        ...emrForm.medications,
        { name: "", dosage: "", frequency: "", duration: "" },
      ],
    });
  };

  const resetEMRForm = () => {
    setShowEMRForm(false);
    setSelectedAppointment(null);
    setEmrForm({
      chiefComplaint: "",
      historyOfPresentIllness: "",
      physicalExamination: "",
      diagnosis: "",
      treatment: "",
      medications: [],
      followUpDate: "",
      notes: "",
      vitalSigns: { bloodPressure: "", heartRate: "", temperature: "", respiratoryRate: "", oxygenSaturation: "" },
    });
    // Refetch data to show the latest state
    fetchAppointments();
    fetchEMRs();
  };

  const updateMedication = (index, field, value) => {
    const updatedMedications = [...emrForm.medications];
    updatedMedications[index][field] = value;
    setEmrForm({ ...emrForm, medications: updatedMedications });
  };

  const removeMedication = (index) => {
    const updatedMedications = emrForm.medications.filter((_, i) => i !== index);
    setEmrForm({ ...emrForm, medications: updatedMedications });
  };

  const fetchAvailability = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/user/doctor/availability", {
        withCredentials: true,
      });
      setAvailability(response.data.availability);
    } catch (error) {
      console.error("Error fetching availability:", error);
    }
  };

  const updateAvailability = async (e) => {
    e.preventDefault();
    try {
      await axios.put("http://localhost:4000/api/v1/user/doctor/availability", availability, {
        withCredentials: true,
      });
      alert("Availability updated successfully!");
      setShowAvailabilityForm(false);
    } catch (error) {
      console.error("Error updating availability:", error);
      alert("Error updating availability");
    }
  };

  const toggleWorkingDay = (day) => {
    const updatedDays = availability.workingDays.includes(day)
      ? availability.workingDays.filter(d => d !== day)
      : [...availability.workingDays, day];
    setAvailability({ ...availability, workingDays: updatedDays });
  };

  const markNotificationAsRead = async (notificationId) => {
    try {
      await axios.put(
        `http://localhost:4000/api/v1/notification/doctor/read/${notificationId}`,
        {},
        { withCredentials: true }
      );
      fetchNotifications();
      fetchUnreadCount();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await axios.put(
        "http://localhost:4000/api/v1/notification/doctor/read-all",
        {},
        { withCredentials: true }
      );
      fetchNotifications();
      fetchUnreadCount();
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await axios.delete(
        `http://localhost:4000/api/v1/notification/doctor/delete/${notificationId}`,
        { withCredentials: true }
      );
      fetchNotifications();
      fetchUnreadCount();
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "20px"
    }}>
      <div style={{ 
        maxWidth: "1400px", 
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
            🏥 Doctor Dashboard
          </h1>
          <p style={{ 
            margin: "0", 
            fontSize: "1.2rem",
            opacity: "0.9"
          }}>
            Welcome, Dr. {user?.firstName} {user?.lastName}
          </p>
          <p style={{ 
            margin: "10px 0 0 0", 
            fontSize: "1rem",
            opacity: "0.8"
          }}>
            Department: {user?.doctorDepartment || "General Medicine"}
          </p>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "20px",
          padding: "30px",
          background: "#f8f9fa"
        }}>
          <div style={{
            background: "white",
            padding: "25px",
            borderRadius: "15px",
            boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
            textAlign: "center",
            border: "3px solid #e3f2fd"
          }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>📅</div>
            <h3 style={{ margin: "0 0 10px 0", color: "#1976d2" }}>Total Appointments</h3>
            <p style={{ margin: "0", fontSize: "2rem", fontWeight: "bold", color: "#1976d2" }}>
              {appointments.length}
            </p>
          </div>
          
          <div style={{
            background: "white",
            padding: "25px",
            borderRadius: "15px",
            boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
            textAlign: "center",
            border: "3px solid #e8f5e8"
          }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>📋</div>
            <h3 style={{ margin: "0 0 10px 0", color: "#388e3c" }}>Medical Records</h3>
            <p style={{ margin: "0", fontSize: "2rem", fontWeight: "bold", color: "#388e3c" }}>
              {emrs.length}
            </p>
          </div>

          <div style={{
            background: "white",
            padding: "25px",
            borderRadius: "15px",
            boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
            textAlign: "center",
            border: "3px solid #fff3e0"
          }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>⏰</div>
            <h3 style={{ margin: "0 0 10px 0", color: "#f57c00" }}>Pending</h3>
            <p style={{ margin: "0", fontSize: "2rem", fontWeight: "bold", color: "#f57c00" }}>
              {appointments.filter(apt => apt.status === "Pending").length}
            </p>
          </div>

          <div style={{
            background: "white",
            padding: "25px",
            borderRadius: "15px",
            boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
            textAlign: "center",
            border: "3px solid #fce4ec"
          }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>✅</div>
            <h3 style={{ margin: "0 0 10px 0", color: "#c2185b" }}>Completed</h3>
            <p style={{ margin: "0", fontSize: "2rem", fontWeight: "bold", color: "#c2185b" }}>
              {appointments.filter(apt => apt.status === "Accepted").length}
            </p>
          </div>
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
              📅 Appointments ({appointments.length})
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
            <button
              onClick={() => setActiveTab("notifications")}
              style={{
                padding: "15px 30px",
                backgroundColor: activeTab === "notifications" ? "#1976d2" : "transparent",
                color: activeTab === "notifications" ? "white" : "#666",
                border: "none",
                cursor: "pointer",
                fontSize: "1.1rem",
                fontWeight: "600",
                borderRadius: "10px 10px 0 0",
                transition: "all 0.3s ease",
                borderBottom: activeTab === "notifications" ? "3px solid #1976d2" : "3px solid transparent",
                position: "relative"
              }}
            >
              🔔 Notifications ({notifications.length})
              {unreadCount > 0 && (
                <span style={{
                  position: "absolute",
                  top: "5px",
                  right: "5px",
                  backgroundColor: "#f44336",
                  color: "white",
                  borderRadius: "50%",
                  width: "20px",
                  height: "20px",
                  fontSize: "0.8rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold"
                }}>
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("availability")}
              style={{
                padding: "15px 30px",
                backgroundColor: activeTab === "availability" ? "#1976d2" : "transparent",
                color: activeTab === "availability" ? "white" : "#666",
                border: "none",
                cursor: "pointer",
                fontSize: "1.1rem",
                fontWeight: "600",
                borderRadius: "10px 10px 0 0",
                transition: "all 0.3s ease",
                borderBottom: activeTab === "availability" ? "3px solid #1976d2" : "3px solid transparent"
              }}
            >
              ⏰ Availability
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div style={{ padding: "30px" }}>
          {activeTab === "appointments" && (
            <div>
              <h2 style={{ 
                margin: "0 0 30px 0", 
                color: "#333",
                fontSize: "1.8rem",
                fontWeight: "600"
              }}>
                📅 Patient Appointments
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
                  <h3 style={{ color: "#666", margin: "0 0 10px 0" }}>No Appointments Yet</h3>
                  <p style={{ color: "#888", margin: "0" }}>New appointments will appear here when patients book with you.</p>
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
                          appointment.status === "Rejected" ? "#f44336" : "#ff9800"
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
                          {appointment.patientId.firstName.charAt(0)}{appointment.patientId.lastName.charAt(0)}
                        </div>
                        <div>
                          <h3 style={{ margin: "0 0 5px 0", color: "#333", fontSize: "1.3rem" }}>
                            {appointment.patientId.firstName} {appointment.patientId.lastName}
                          </h3>
                          <p style={{ margin: "0", color: "#666", fontSize: "0.9rem" }}>
                            {appointment.patientId.email}
                          </p>
                        </div>
                      </div>

                      <div style={{ marginBottom: "20px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                          <span style={{ color: "#666", fontWeight: "500" }}>📞 Phone:</span>
                          <span style={{ color: "#333" }}>{appointment.patientId.phone}</span>
                        </div>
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
                                           appointment.status === "Rejected" ? "#ffebee" : "#fff3e0",
                            color: appointment.status === "Accepted" ? "#2e7d32" : 
                                   appointment.status === "Rejected" ? "#c62828" : "#ef6c00"
                          }}>
                            {appointment.status}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        {appointment.status === "Pending" && (
                          <>
                            <button
                              onClick={() => updateAppointmentStatus(appointment._id, "Accepted")}
                              style={{
                                background: "linear-gradient(135deg, #4caf50 0%, #45a049 100%)",
                                color: "white",
                                padding: "10px 20px",
                                border: "none",
                                borderRadius: "25px",
                                cursor: "pointer",
                                fontSize: "0.9rem",
                                fontWeight: "600",
                                boxShadow: "0 3px 10px rgba(76, 175, 80, 0.3)",
                                transition: "all 0.2s ease"
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "translateY(-1px)";
                                e.currentTarget.style.boxShadow = "0 5px 15px rgba(76, 175, 80, 0.4)";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "translateY(0)";
                                e.currentTarget.style.boxShadow = "0 3px 10px rgba(76, 175, 80, 0.3)";
                              }}
                            >
                              ✅ Accept
                            </button>
                            <button
                              onClick={() => updateAppointmentStatus(appointment._id, "Rejected")}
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
                              ❌ Reject
                            </button>
                          </>
                        )}
                        {appointment.status === "Accepted" && !appointment.hasVisited && (
                          <button
                            onClick={() => {
                              setSelectedAppointment(appointment);
                              setShowEMRForm(true);
                            }}
                            style={{
                              background: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
                              color: "white",
                              padding: "10px 20px",
                              border: "none",
                              borderRadius: "25px",
                              cursor: "pointer",
                              fontSize: "0.9rem",
                              fontWeight: "600",
                              boxShadow: "0 3px 10px rgba(25, 118, 210, 0.3)",
                              transition: "all 0.2s ease"
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "translateY(-1px)";
                              e.currentTarget.style.boxShadow = "0 5px 15px rgba(25, 118, 210, 0.4)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "translateY(0)";
                              e.currentTarget.style.boxShadow = "0 3px 10px rgba(25, 118, 210, 0.3)";
                            }}
                          >
                            📝 Create EMR
                          </button>
                        )}
                      </div>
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
                📋 Electronic Medical Records
              </h2>
              {emrs.length === 0 ? (
                <div style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  background: "#f8f9fa",
                  borderRadius: "15px",
                  border: "2px dashed #ddd"
                }}>
                  <div style={{ fontSize: "4rem", marginBottom: "20px" }}>📋</div>
                  <h3 style={{ color: "#666", margin: "0 0 10px 0" }}>No Medical Records Yet</h3>
                  <p style={{ color: "#888", margin: "0" }}>EMRs will appear here after you create them for patients.</p>
                </div>
              ) : (
                <div style={{ 
                  display: "grid", 
                  gap: "20px",
                  gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))"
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
                        transition: "transform 0.2s ease, box-shadow 0.2s ease",
                        borderLeft: "5px solid #4caf50"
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
                          background: "linear-gradient(135deg, #4caf50 0%, #45a049 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "white",
                          fontSize: "1.2rem",
                          fontWeight: "bold",
                          marginRight: "15px"
                        }}>
                          {emr.patientId.firstName.charAt(0)}{emr.patientId.lastName.charAt(0)}
                        </div>
                        <div>
                          <h3 style={{ margin: "0 0 5px 0", color: "#333", fontSize: "1.3rem" }}>
                            {emr.patientId.firstName} {emr.patientId.lastName}
                          </h3>
                          <p style={{ margin: "0", color: "#666", fontSize: "0.9rem" }}>
                            Medical Record #{emr._id.slice(-6)}
                          </p>
                        </div>
                      </div>

                      <div style={{ marginBottom: "20px" }}>
                        <div style={{ marginBottom: "15px" }}>
                          <span style={{ color: "#666", fontWeight: "500", fontSize: "0.9rem" }}>📅 Visit Date:</span>
                          <p style={{ margin: "5px 0 0 0", color: "#333", fontSize: "1rem" }}>
                            {new Date(emr.createdAt).toLocaleDateString()}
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
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ color: "#666", fontWeight: "500", fontSize: "0.9rem" }}>Status:</span>
                          <span style={{
                            padding: "5px 15px",
                            borderRadius: "20px",
                            fontSize: "0.9rem",
                            fontWeight: "600",
                            backgroundColor: "#e8f5e8",
                            color: "#2e7d32"
                          }}>
                            Completed
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "notifications" && (
            <div>
              <div style={{ 
                display: "flex", 
                justifyContent: "space-between", 
                alignItems: "center", 
                marginBottom: "30px" 
              }}>
                <h2 style={{ 
                  margin: "0", 
                  color: "#333",
                  fontSize: "1.8rem",
                  fontWeight: "600"
                }}>
                  🔔 Notifications
                </h2>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsAsRead}
                    style={{
                      background: "linear-gradient(135deg, #4caf50 0%, #45a049 100%)",
                      color: "white",
                      padding: "10px 20px",
                      border: "none",
                      borderRadius: "25px",
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      fontWeight: "600",
                      boxShadow: "0 3px 10px rgba(76, 175, 80, 0.3)",
                      transition: "all 0.2s ease"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-1px)";
                      e.currentTarget.style.boxShadow = "0 5px 15px rgba(76, 175, 80, 0.4)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 3px 10px rgba(76, 175, 80, 0.3)";
                    }}
                  >
                    ✅ Mark All as Read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  background: "#f8f9fa",
                  borderRadius: "15px",
                  border: "2px dashed #ddd"
                }}>
                  <div style={{ fontSize: "4rem", marginBottom: "20px" }}>🔔</div>
                  <h3 style={{ color: "#666", margin: "0 0 10px 0" }}>No Notifications Yet</h3>
                  <p style={{ color: "#888", margin: "0" }}>You'll receive notifications when patients book appointments with you.</p>
                </div>
              ) : (
                <div style={{ 
                  display: "grid", 
                  gap: "20px",
                  gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))"
                }}>
                  {notifications.map((notification) => (
                    <div
                      key={notification._id}
                      style={{
                        background: "white",
                        border: "1px solid #e0e0e0",
                        borderRadius: "15px",
                        padding: "25px",
                        boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
                        transition: "transform 0.2s ease, box-shadow 0.2s ease",
                        borderLeft: `5px solid ${notification.isRead ? "#e0e0e0" : "#1976d2"}`,
                        opacity: notification.isRead ? 0.7 : 1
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
                          background: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "white",
                          fontSize: "1.2rem",
                          fontWeight: "bold",
                          marginRight: "15px"
                        }}>
                          {notification.patientId.firstName.charAt(0)}{notification.patientId.lastName.charAt(0)}
                        </div>
                        <div style={{ flex: 1 }}>
                          <h3 style={{ margin: "0 0 5px 0", color: "#333", fontSize: "1.3rem" }}>
                            {notification.title}
                          </h3>
                          <p style={{ margin: "0", color: "#666", fontSize: "0.9rem" }}>
                            {new Date(notification.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!notification.isRead && (
                          <div style={{
                            width: "12px",
                            height: "12px",
                            borderRadius: "50%",
                            backgroundColor: "#1976d2",
                            marginLeft: "10px"
                          }}></div>
                        )}
                      </div>

                      <div style={{ marginBottom: "20px" }}>
                        <p style={{ 
                          margin: "0 0 15px 0", 
                          color: "#333", 
                          fontSize: "1rem",
                          lineHeight: "1.5"
                        }}>
                          {notification.message}
                        </p>
                        
                        <div style={{ 
                          display: "grid", 
                          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", 
                          gap: "10px",
                          marginBottom: "15px"
                        }}>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "#666", fontWeight: "500", fontSize: "0.9rem" }}>Patient:</span>
                            <span style={{ color: "#333", fontSize: "0.9rem" }}>
                              {notification.patientName}
                            </span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "#666", fontWeight: "500", fontSize: "0.9rem" }}>Date:</span>
                            <span style={{ color: "#333", fontSize: "0.9rem" }}>
                              {notification.appointmentDate}
                            </span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "#666", fontWeight: "500", fontSize: "0.9rem" }}>Department:</span>
                            <span style={{ color: "#333", fontSize: "0.9rem" }}>
                              {notification.department}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        {!notification.isRead && (
                          <button
                            onClick={() => markNotificationAsRead(notification._id)}
                            style={{
                              background: "linear-gradient(135deg, #4caf50 0%, #45a049 100%)",
                              color: "white",
                              padding: "8px 16px",
                              border: "none",
                              borderRadius: "20px",
                              cursor: "pointer",
                              fontSize: "0.8rem",
                              fontWeight: "600",
                              boxShadow: "0 3px 10px rgba(76, 175, 80, 0.3)",
                              transition: "all 0.2s ease"
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "translateY(-1px)";
                              e.currentTarget.style.boxShadow = "0 5px 15px rgba(76, 175, 80, 0.4)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "translateY(0)";
                              e.currentTarget.style.boxShadow = "0 3px 10px rgba(76, 175, 80, 0.3)";
                            }}
                          >
                            ✅ Mark as Read
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notification._id)}
                          style={{
                            background: "linear-gradient(135deg, #f44336 0%, #d32f2f 100%)",
                            color: "white",
                            padding: "8px 16px",
                            border: "none",
                            borderRadius: "20px",
                            cursor: "pointer",
                            fontSize: "0.8rem",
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
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "availability" && (
            <div>
              <div style={{ 
                display: "flex", 
                justifyContent: "space-between", 
                alignItems: "center", 
                marginBottom: "30px" 
              }}>
                <h2 style={{ 
                  margin: "0", 
                  color: "#333",
                  fontSize: "1.8rem",
                  fontWeight: "600"
                }}>
                  ⏰ Manage Availability
                </h2>
                <button
                  onClick={() => setShowAvailabilityForm(true)}
                  style={{
                    background: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
                    color: "white",
                    padding: "12px 24px",
                    border: "none",
                    borderRadius: "25px",
                    cursor: "pointer",
                    fontSize: "1rem",
                    fontWeight: "600",
                    boxShadow: "0 3px 10px rgba(25, 118, 210, 0.3)",
                    transition: "all 0.2s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-1px)";
                    e.currentTarget.style.boxShadow = "0 5px 15px rgba(25, 118, 210, 0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 3px 10px rgba(25, 118, 210, 0.3)";
                  }}
                >
                  ✏️ Change Availability
                </button>
              </div>

              {/* Current Availability Display */}
              <div style={{
                background: "white",
                border: "1px solid #e0e0e0",
                borderRadius: "15px",
                padding: "30px",
                boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
                marginBottom: "20px"
              }}>
                <h3 style={{ 
                  margin: "0 0 20px 0", 
                  color: "#333",
                  fontSize: "1.3rem",
                  fontWeight: "600"
                }}>
                  📅 Current Schedule
                </h3>
                
                <div style={{ 
                  display: "grid", 
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
                  gap: "20px",
                  marginBottom: "20px"
                }}>
                  <div style={{
                    background: "#f8f9fa",
                    padding: "15px",
                    borderRadius: "10px",
                    border: "2px solid #e3f2fd"
                  }}>
                    <div style={{ fontSize: "1.1rem", fontWeight: "600", color: "#1976d2", marginBottom: "5px" }}>
                      🕘 Start Time
                    </div>
                    <div style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#333" }}>
                      {availability.startTime}
                    </div>
                  </div>
                  
                  <div style={{
                    background: "#f8f9fa",
                    padding: "15px",
                    borderRadius: "10px",
                    border: "2px solid #e8f5e8"
                  }}>
                    <div style={{ fontSize: "1.1rem", fontWeight: "600", color: "#388e3c", marginBottom: "5px" }}>
                      🕔 End Time
                    </div>
                    <div style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#333" }}>
                      {availability.endTime}
                    </div>
                  </div>
                  
                  <div style={{
                    background: "#f8f9fa",
                    padding: "15px",
                    borderRadius: "10px",
                    border: "2px solid #fff3e0"
                  }}>
                    <div style={{ fontSize: "1.1rem", fontWeight: "600", color: "#f57c00", marginBottom: "5px" }}>
                      📊 Status
                    </div>
                    <div style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#333" }}>
                      {availability.isAvailable ? "Available" : "Unavailable"}
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: "1.1rem", fontWeight: "600", color: "#333", marginBottom: "10px" }}>
                    📅 Working Days
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
                      <span
                        key={day}
                        style={{
                          padding: "8px 16px",
                          borderRadius: "20px",
                          fontSize: "0.9rem",
                          fontWeight: "600",
                          backgroundColor: availability.workingDays.includes(day) ? "#e8f5e8" : "#f5f5f5",
                          color: availability.workingDays.includes(day) ? "#2e7d32" : "#666",
                          border: availability.workingDays.includes(day) ? "2px solid #4caf50" : "2px solid #e0e0e0"
                        }}
                      >
                        {day}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

      {showEMRForm && selectedAppointment && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.7)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1000,
          padding: "20px"
        }}>
          <div style={{
            backgroundColor: "white",
            padding: "0",
            borderRadius: "20px",
            maxWidth: "800px",
            width: "100%",
            maxHeight: "90vh",
            overflow: "hidden",
            boxShadow: "0 20px 40px rgba(0,0,0,0.3)"
          }}>
            {/* Modal Header */}
            <div style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              padding: "25px 30px",
              textAlign: "center"
            }}>
              <h2 style={{ margin: "0", fontSize: "1.5rem", fontWeight: "600" }}>
                📝 Create Medical Record
              </h2>
              <p style={{ margin: "10px 0 0 0", opacity: "0.9" }}>
                Patient: {selectedAppointment.patientId.firstName} {selectedAppointment.patientId.lastName}
              </p>
            </div>

            {/* Modal Content */}
            <div style={{
              padding: "30px",
              maxHeight: "calc(90vh - 120px)",
              overflow: "auto"
            }}>
            <form onSubmit={createEMR}>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: "600", 
                  color: "#333",
                  fontSize: "1rem"
                }}>
                  🩺 Chief Complaint:
                </label>
                <textarea
                  value={emrForm.chiefComplaint}
                  onChange={(e) => setEmrForm({ ...emrForm, chiefComplaint: e.target.value })}
                  required
                  placeholder="Describe the patient's main complaint..."
                  style={{ 
                    width: "100%", 
                    padding: "12px", 
                    marginTop: "5px",
                    border: "2px solid #e0e0e0",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    fontFamily: "inherit",
                    resize: "vertical",
                    minHeight: "80px",
                    transition: "border-color 0.2s ease"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                  onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: "600", 
                  color: "#333",
                  fontSize: "1rem"
                }}>
                  📋 History of Present Illness:
                </label>
                <textarea
                  value={emrForm.historyOfPresentIllness}
                  onChange={(e) => setEmrForm({ ...emrForm, historyOfPresentIllness: e.target.value })}
                  required
                  placeholder="Detailed history of the current illness..."
                  style={{ 
                    width: "100%", 
                    padding: "12px", 
                    marginTop: "5px",
                    border: "2px solid #e0e0e0",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    fontFamily: "inherit",
                    resize: "vertical",
                    minHeight: "100px",
                    transition: "border-color 0.2s ease"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                  onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: "600", 
                  color: "#333",
                  fontSize: "1rem"
                }}>
                  🔍 Physical Examination:
                </label>
                <textarea
                  value={emrForm.physicalExamination}
                  onChange={(e) => setEmrForm({ ...emrForm, physicalExamination: e.target.value })}
                  required
                  placeholder="Physical examination findings..."
                  style={{ 
                    width: "100%", 
                    padding: "12px", 
                    marginTop: "5px",
                    border: "2px solid #e0e0e0",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    fontFamily: "inherit",
                    resize: "vertical",
                    minHeight: "100px",
                    transition: "border-color 0.2s ease"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                  onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: "600", 
                  color: "#333",
                  fontSize: "1rem"
                }}>
                  🩺 Diagnosis:
                </label>
                <input
                  type="text"
                  value={emrForm.diagnosis}
                  onChange={(e) => setEmrForm({ ...emrForm, diagnosis: e.target.value })}
                  required
                  placeholder="Enter the diagnosis..."
                  style={{ 
                    width: "100%", 
                    padding: "12px", 
                    marginTop: "5px",
                    border: "2px solid #e0e0e0",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    fontFamily: "inherit",
                    transition: "border-color 0.2s ease"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                  onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: "600", 
                  color: "#333",
                  fontSize: "1rem"
                }}>
                  💊 Treatment Plan:
                </label>
                <textarea
                  value={emrForm.treatment}
                  onChange={(e) => setEmrForm({ ...emrForm, treatment: e.target.value })}
                  required
                  placeholder="Treatment plan and recommendations..."
                  style={{ 
                    width: "100%", 
                    padding: "12px", 
                    marginTop: "5px",
                    border: "2px solid #e0e0e0",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    fontFamily: "inherit",
                    resize: "vertical",
                    minHeight: "100px",
                    transition: "border-color 0.2s ease"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                  onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: "600", 
                  color: "#333",
                  fontSize: "1rem"
                }}>
                  📊 Vital Signs:
                </label>
                <div style={{ 
                  display: "grid", 
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
                  gap: "15px", 
                  marginTop: "10px" 
                }}>
                  <div>
                    <label style={{ fontSize: "0.9rem", color: "#666", marginBottom: "5px", display: "block" }}>
                      Blood Pressure
                    </label>
                    <input
                      type="text"
                      placeholder="120/80 mmHg"
                      value={emrForm.vitalSigns.bloodPressure}
                      onChange={(e) => setEmrForm({
                        ...emrForm,
                        vitalSigns: { ...emrForm.vitalSigns, bloodPressure: e.target.value }
                      })}
                      style={{ 
                        width: "100%",
                        padding: "12px", 
                        border: "2px solid #e0e0e0",
                        borderRadius: "8px",
                        fontSize: "1rem",
                        transition: "border-color 0.2s ease"
                      }}
                      onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                      onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.9rem", color: "#666", marginBottom: "5px", display: "block" }}>
                      Heart Rate
                    </label>
                    <input
                      type="text"
                      placeholder="72 bpm"
                      value={emrForm.vitalSigns.heartRate}
                      onChange={(e) => setEmrForm({
                        ...emrForm,
                        vitalSigns: { ...emrForm.vitalSigns, heartRate: e.target.value }
                      })}
                      style={{ 
                        width: "100%",
                        padding: "12px", 
                        border: "2px solid #e0e0e0",
                        borderRadius: "8px",
                        fontSize: "1rem",
                        transition: "border-color 0.2s ease"
                      }}
                      onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                      onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.9rem", color: "#666", marginBottom: "5px", display: "block" }}>
                      Temperature
                    </label>
                    <input
                      type="text"
                      placeholder="98.6°F"
                      value={emrForm.vitalSigns.temperature}
                      onChange={(e) => setEmrForm({
                        ...emrForm,
                        vitalSigns: { ...emrForm.vitalSigns, temperature: e.target.value }
                      })}
                      style={{ 
                        width: "100%",
                        padding: "12px", 
                        border: "2px solid #e0e0e0",
                        borderRadius: "8px",
                        fontSize: "1rem",
                        transition: "border-color 0.2s ease"
                      }}
                      onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                      onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.9rem", color: "#666", marginBottom: "5px", display: "block" }}>
                      Respiratory Rate
                    </label>
                    <input
                      type="text"
                      placeholder="16 breaths/min"
                      value={emrForm.vitalSigns.respiratoryRate}
                      onChange={(e) => setEmrForm({
                        ...emrForm,
                        vitalSigns: { ...emrForm.vitalSigns, respiratoryRate: e.target.value }
                      })}
                      style={{ 
                        width: "100%",
                        padding: "12px", 
                        border: "2px solid #e0e0e0",
                        borderRadius: "8px",
                        fontSize: "1rem",
                        transition: "border-color 0.2s ease"
                      }}
                      onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                      onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                    />
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: "600", 
                  color: "#333",
                  fontSize: "1rem"
                }}>
                  💊 Medications:
                </label>
                {emrForm.medications.map((med, index) => (
                  <div key={index} style={{ 
                    display: "grid", 
                    gridTemplateColumns: "2fr 1fr 1fr 1fr auto", 
                    gap: "10px", 
                    marginTop: "10px",
                    alignItems: "end"
                  }}>
                    <input
                      type="text"
                      placeholder="Medication Name"
                      value={med.name}
                      onChange={(e) => updateMedication(index, "name", e.target.value)}
                      style={{ 
                        padding: "12px", 
                        border: "2px solid #e0e0e0",
                        borderRadius: "8px",
                        fontSize: "1rem",
                        transition: "border-color 0.2s ease"
                      }}
                      onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                      onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                    />
                    <input
                      type="text"
                      placeholder="Dosage"
                      value={med.dosage}
                      onChange={(e) => updateMedication(index, "dosage", e.target.value)}
                      style={{ 
                        padding: "12px", 
                        border: "2px solid #e0e0e0",
                        borderRadius: "8px",
                        fontSize: "1rem",
                        transition: "border-color 0.2s ease"
                      }}
                      onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                      onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                    />
                    <input
                      type="text"
                      placeholder="Frequency"
                      value={med.frequency}
                      onChange={(e) => updateMedication(index, "frequency", e.target.value)}
                      style={{ 
                        padding: "12px", 
                        border: "2px solid #e0e0e0",
                        borderRadius: "8px",
                        fontSize: "1rem",
                        transition: "border-color 0.2s ease"
                      }}
                      onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                      onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                    />
                    <input
                      type="text"
                      placeholder="Duration"
                      value={med.duration}
                      onChange={(e) => updateMedication(index, "duration", e.target.value)}
                      style={{ 
                        padding: "12px", 
                        border: "2px solid #e0e0e0",
                        borderRadius: "8px",
                        fontSize: "1rem",
                        transition: "border-color 0.2s ease"
                      }}
                      onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                      onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                    />
                    <button
                      type="button"
                      onClick={() => removeMedication(index)}
                      style={{ 
                        background: "linear-gradient(135deg, #f44336 0%, #d32f2f 100%)",
                        color: "white", 
                        border: "none", 
                        padding: "12px 15px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.9rem",
                        fontWeight: "600"
                      }}
                    >
                      ❌
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addMedication}
                  style={{
                    background: "linear-gradient(135deg, #4caf50 0%, #45a049 100%)",
                    color: "white",
                    border: "none",
                    padding: "12px 20px",
                    marginTop: "15px",
                    cursor: "pointer",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    fontWeight: "600",
                    boxShadow: "0 3px 10px rgba(76, 175, 80, 0.3)"
                  }}
                >
                  ➕ Add Medication
                </button>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: "600", 
                  color: "#333",
                  fontSize: "1rem"
                }}>
                  📅 Follow-up Date:
                </label>
                <input
                  type="date"
                  value={emrForm.followUpDate}
                  onChange={(e) => setEmrForm({ ...emrForm, followUpDate: e.target.value })}
                  style={{ 
                    width: "100%", 
                    padding: "12px", 
                    marginTop: "5px",
                    border: "2px solid #e0e0e0",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    transition: "border-color 0.2s ease"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                  onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                />
              </div>

              <div style={{ marginBottom: "30px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: "600", 
                  color: "#333",
                  fontSize: "1rem"
                }}>
                  📝 Additional Notes:
                </label>
                <textarea
                  value={emrForm.notes}
                  onChange={(e) => setEmrForm({ ...emrForm, notes: e.target.value })}
                  placeholder="Any additional notes or recommendations..."
                  style={{ 
                    width: "100%", 
                    padding: "12px", 
                    marginTop: "5px",
                    border: "2px solid #e0e0e0",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    fontFamily: "inherit",
                    resize: "vertical",
                    minHeight: "80px",
                    transition: "border-color 0.2s ease"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                  onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                />
              </div>

              <div style={{ 
                display: "flex", 
                gap: "15px", 
                justifyContent: "center",
                paddingTop: "20px",
                borderTop: "1px solid #e0e0e0"
              }}>
                <button
                  type="submit"
                  style={{
                    background: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
                    color: "white",
                    padding: "15px 30px",
                    border: "none",
                    borderRadius: "25px",
                    cursor: "pointer",
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    boxShadow: "0 5px 15px rgba(25, 118, 210, 0.3)",
                    transition: "all 0.2s ease",
                    minWidth: "150px"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow = "0 8px 20px rgba(25, 118, 210, 0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 5px 15px rgba(25, 118, 210, 0.3)";
                  }}
                >
                  💾 Create EMR
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetEMRForm();
                  }}
                  style={{
                    background: "linear-gradient(135deg, #6c757d 0%, #5a6268 100%)",
                    color: "white",
                    padding: "15px 30px",
                    border: "none",
                    borderRadius: "25px",
                    cursor: "pointer",
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    boxShadow: "0 5px 15px rgba(108, 117, 125, 0.3)",
                    transition: "all 0.2s ease",
                    minWidth: "150px"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow = "0 8px 20px rgba(108, 117, 125, 0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 5px 15px rgba(108, 117, 125, 0.3)";
                  }}
                >
                  ❌ Cancel
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}

      {showAvailabilityForm && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.7)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1000,
          padding: "20px"
        }}>
          <div style={{
            backgroundColor: "white",
            padding: "0",
            borderRadius: "20px",
            maxWidth: "600px",
            width: "100%",
            maxHeight: "90vh",
            overflow: "hidden",
            boxShadow: "0 20px 40px rgba(0,0,0,0.3)"
          }}>
            {/* Modal Header */}
            <div style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              padding: "25px 30px",
              textAlign: "center"
            }}>
              <h2 style={{ margin: "0", fontSize: "1.5rem", fontWeight: "600" }}>
                ⏰ Update Availability
              </h2>
              <p style={{ margin: "10px 0 0 0", opacity: "0.9" }}>
                Set your working hours and days
              </p>
            </div>

            {/* Modal Content */}
            <div style={{
              padding: "30px",
              maxHeight: "calc(90vh - 120px)",
              overflow: "auto"
            }}>
              <form onSubmit={updateAvailability}>
                <div style={{ marginBottom: "20px" }}>
                  <label style={{ 
                    display: "block", 
                    marginBottom: "8px", 
                    fontWeight: "600", 
                    color: "#333",
                    fontSize: "1rem"
                  }}>
                    🕘 Start Time:
                  </label>
                  <input
                    type="time"
                    value={availability.startTime}
                    onChange={(e) => setAvailability({ ...availability, startTime: e.target.value })}
                    required
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
                      marginTop: "5px",
                      border: "2px solid #e0e0e0",
                      borderRadius: "8px",
                      fontSize: "1rem",
                      transition: "border-color 0.2s ease"
                    }}
                    onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                    onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                  />
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label style={{ 
                    display: "block", 
                    marginBottom: "8px", 
                    fontWeight: "600", 
                    color: "#333",
                    fontSize: "1rem"
                  }}>
                    🕔 End Time:
                  </label>
                  <input
                    type="time"
                    value={availability.endTime}
                    onChange={(e) => setAvailability({ ...availability, endTime: e.target.value })}
                    required
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
                      marginTop: "5px",
                      border: "2px solid #e0e0e0",
                      borderRadius: "8px",
                      fontSize: "1rem",
                      transition: "border-color 0.2s ease"
                    }}
                    onFocus={(e) => e.target.style.borderColor = "#1976d2"}
                    onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                  />
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label style={{ 
                    display: "block", 
                    marginBottom: "8px", 
                    fontWeight: "600", 
                    color: "#333",
                    fontSize: "1rem"
                  }}>
                    📅 Working Days:
                  </label>
                  <div style={{ 
                    display: "grid", 
                    gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", 
                    gap: "10px", 
                    marginTop: "10px" 
                  }}>
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleWorkingDay(day)}
                        style={{
                          padding: "10px",
                          borderRadius: "8px",
                          border: "2px solid #e0e0e0",
                          backgroundColor: availability.workingDays.includes(day) ? "#e8f5e8" : "white",
                          color: availability.workingDays.includes(day) ? "#2e7d32" : "#666",
                          cursor: "pointer",
                          fontSize: "0.9rem",
                          fontWeight: "600",
                          transition: "all 0.2s ease"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#1976d2";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = availability.workingDays.includes(day) ? "#4caf50" : "#e0e0e0";
                        }}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: "30px" }}>
                  <label style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    gap: "10px",
                    fontWeight: "600", 
                    color: "#333",
                    fontSize: "1rem",
                    cursor: "pointer"
                  }}>
                    <input
                      type="checkbox"
                      checked={availability.isAvailable}
                      onChange={(e) => setAvailability({ ...availability, isAvailable: e.target.checked })}
                      style={{ 
                        width: "18px", 
                        height: "18px",
                        cursor: "pointer"
                      }}
                    />
                    📊 Currently Available for Appointments
                  </label>
                </div>

                <div style={{ 
                  display: "flex", 
                  gap: "15px", 
                  justifyContent: "center",
                  paddingTop: "20px",
                  borderTop: "1px solid #e0e0e0"
                }}>
                  <button
                    type="submit"
                    style={{
                      background: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
                      color: "white",
                      padding: "15px 30px",
                      border: "none",
                      borderRadius: "25px",
                      cursor: "pointer",
                      fontSize: "1.1rem",
                      fontWeight: "600",
                      boxShadow: "0 5px 15px rgba(25, 118, 210, 0.3)",
                      transition: "all 0.2s ease",
                      minWidth: "150px"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 8px 20px rgba(25, 118, 210, 0.4)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 5px 15px rgba(25, 118, 210, 0.3)";
                    }}
                  >
                    💾 Update Availability
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAvailabilityForm(false)}
                    style={{
                      background: "linear-gradient(135deg, #6c757d 0%, #5a6268 100%)",
                      color: "white",
                      padding: "15px 30px",
                      border: "none",
                      borderRadius: "25px",
                      cursor: "pointer",
                      fontSize: "1.1rem",
                      fontWeight: "600",
                      boxShadow: "0 5px 15px rgba(108, 117, 125, 0.3)",
                      transition: "all 0.2s ease",
                      minWidth: "150px"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 8px 20px rgba(108, 117, 125, 0.4)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 5px 15px rgba(108, 117, 125, 0.3)";
                    }}
                  >
                    ❌ Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
