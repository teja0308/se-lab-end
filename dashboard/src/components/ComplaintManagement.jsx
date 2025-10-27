import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const ComplaintManagement = () => {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");

  useEffect(() => {
    fetchComplaints();
    fetchStats();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/complaint/admin/all", {
        withCredentials: true,
      });
      setComplaints(response.data.complaints);
    } catch (error) {
      console.error("Error fetching complaints:", error);
      toast.error("Failed to fetch complaints");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/complaint/admin/stats", {
        withCredentials: true,
      });
      setStats(response.data.stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const updateComplaintStatus = async (complaintId, status, adminNotes = "", priority = "") => {
    try {
      await axios.put(
        `http://localhost:4000/api/v1/complaint/admin/${complaintId}/status`,
        { status, adminNotes, priority },
        { withCredentials: true }
      );
      
      toast.success("Complaint status updated successfully!");
      fetchComplaints();
      fetchStats();
      setShowModal(false);
    } catch (error) {
      console.error("Error updating complaint:", error);
      toast.error("Failed to update complaint status");
    }
  };

  const deleteComplaint = async (complaintId) => {
    if (window.confirm("Are you sure you want to delete this complaint?")) {
      try {
        await axios.delete(`http://localhost:4000/api/v1/complaint/admin/${complaintId}`, {
          withCredentials: true,
        });
        
        toast.success("Complaint deleted successfully!");
        fetchComplaints();
        fetchStats();
      } catch (error) {
        console.error("Error deleting complaint:", error);
        toast.error("Failed to delete complaint");
      }
    }
  };

  const openComplaintModal = (complaint) => {
    setSelectedComplaint(complaint);
    setShowModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending": return "#ff9800";
      case "In Progress": return "#2196f3";
      case "Resolved": return "#4caf50";
      case "Closed": return "#9e9e9e";
      default: return "#666";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Urgent": return "#f44336";
      case "High": return "#ff5722";
      case "Medium": return "#ff9800";
      case "Low": return "#4caf50";
      default: return "#666";
    }
  };

  const filteredComplaints = complaints.filter(complaint => {
    const statusMatch = filterStatus === "All" || complaint.status === filterStatus;
    const priorityMatch = filterPriority === "All" || complaint.priority === filterPriority;
    return statusMatch && priorityMatch;
  });

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <div style={{ fontSize: "2rem", marginBottom: "20px" }}>⏳</div>
        <h3>Loading complaints...</h3>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      {/* Header */}
      <div style={{ marginBottom: "30px" }}>
        <h1 style={{ color: "#333", marginBottom: "10px" }}>📋 Complaint Management</h1>
        <p style={{ color: "#666" }}>Manage and respond to student complaints</p>
      </div>

      {/* Statistics Cards */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
        gap: "20px", 
        marginBottom: "30px" 
      }}>
        <div style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          padding: "20px",
          borderRadius: "15px",
          textAlign: "center"
        }}>
          <h3 style={{ margin: "0 0 10px 0", fontSize: "2rem" }}>{stats.total || 0}</h3>
          <p style={{ margin: "0", opacity: "0.9" }}>Total Complaints</p>
        </div>
        
        <div style={{
          background: "linear-gradient(135deg, #ff9800 0%, #f57c00 100%)",
          color: "white",
          padding: "20px",
          borderRadius: "15px",
          textAlign: "center"
        }}>
          <h3 style={{ margin: "0 0 10px 0", fontSize: "2rem" }}>{stats.pending || 0}</h3>
          <p style={{ margin: "0", opacity: "0.9" }}>Pending</p>
        </div>
        
        <div style={{
          background: "linear-gradient(135deg, #2196f3 0%, #1976d2 100%)",
          color: "white",
          padding: "20px",
          borderRadius: "15px",
          textAlign: "center"
        }}>
          <h3 style={{ margin: "0 0 10px 0", fontSize: "2rem" }}>{stats.inProgress || 0}</h3>
          <p style={{ margin: "0", opacity: "0.9" }}>In Progress</p>
        </div>
        
        <div style={{
          background: "linear-gradient(135deg, #4caf50 0%, #388e3c 100%)",
          color: "white",
          padding: "20px",
          borderRadius: "15px",
          textAlign: "center"
        }}>
          <h3 style={{ margin: "0 0 10px 0", fontSize: "2rem" }}>{stats.resolved || 0}</h3>
          <p style={{ margin: "0", opacity: "0.9" }}>Resolved</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ 
        display: "flex", 
        gap: "20px", 
        marginBottom: "20px",
        flexWrap: "wrap"
      }}>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{
            padding: "10px 15px",
            border: "2px solid #ddd",
            borderRadius: "8px",
            fontSize: "16px"
          }}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
        
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          style={{
            padding: "10px 15px",
            border: "2px solid #ddd",
            borderRadius: "8px",
            fontSize: "16px"
          }}
        >
          <option value="All">All Priority</option>
          <option value="Urgent">Urgent</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Complaints Table */}
      <div style={{
        background: "white",
        borderRadius: "15px",
        boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
        overflow: "hidden"
      }}>
        <div style={{ padding: "20px", borderBottom: "1px solid #eee" }}>
          <h3 style={{ margin: "0", color: "#333" }}>Complaints ({filteredComplaints.length})</h3>
        </div>
        
        {filteredComplaints.length === 0 ? (
          <div style={{ textAlign: "center", padding: "50px" }}>
            <div style={{ fontSize: "4rem", marginBottom: "20px" }}>📭</div>
            <h3 style={{ color: "#666", margin: "0 0 10px 0" }}>No Complaints Found</h3>
            <p style={{ color: "#888", margin: "0" }}>No complaints match your current filters.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8f9fa" }}>
                  <th style={{ padding: "15px", textAlign: "left", borderBottom: "1px solid #eee" }}>Student</th>
                  <th style={{ padding: "15px", textAlign: "left", borderBottom: "1px solid #eee" }}>Subject</th>
                  <th style={{ padding: "15px", textAlign: "left", borderBottom: "1px solid #eee" }}>Status</th>
                  <th style={{ padding: "15px", textAlign: "left", borderBottom: "1px solid #eee" }}>Priority</th>
                  <th style={{ padding: "15px", textAlign: "left", borderBottom: "1px solid #eee" }}>Date</th>
                  <th style={{ padding: "15px", textAlign: "center", borderBottom: "1px solid #eee" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredComplaints.map((complaint) => (
                  <tr key={complaint._id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                    <td style={{ padding: "15px" }}>
                      <div>
                        <div style={{ fontWeight: "600", color: "#333" }}>
                          {complaint.firstName} {complaint.lastName}
                        </div>
                        <div style={{ fontSize: "14px", color: "#666" }}>
                          {complaint.email}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "15px" }}>
                      <div style={{ fontWeight: "500", color: "#333" }}>
                        {complaint.subject}
                      </div>
                    </td>
                    <td style={{ padding: "15px" }}>
                      <span style={{
                        padding: "5px 12px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: "600",
                        backgroundColor: getStatusColor(complaint.status) + "20",
                        color: getStatusColor(complaint.status)
                      }}>
                        {complaint.status}
                      </span>
                    </td>
                    <td style={{ padding: "15px" }}>
                      <span style={{
                        padding: "5px 12px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: "600",
                        backgroundColor: getPriorityColor(complaint.priority) + "20",
                        color: getPriorityColor(complaint.priority)
                      }}>
                        {complaint.priority}
                      </span>
                    </td>
                    <td style={{ padding: "15px", color: "#666" }}>
                      {new Date(complaint.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "15px", textAlign: "center" }}>
                      <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                        <button
                          onClick={() => openComplaintModal(complaint)}
                          style={{
                            padding: "8px 12px",
                            backgroundColor: "#2196f3",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "12px"
                          }}
                        >
                          👁️ View
                        </button>
                        <button
                          onClick={() => deleteComplaint(complaint._id)}
                          style={{
                            padding: "8px 12px",
                            backgroundColor: "#f44336",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "12px"
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Complaint Detail Modal */}
      {showModal && selectedComplaint && (
        <div style={{
          position: "fixed",
          top: "0",
          left: "0",
          right: "0",
          bottom: "0",
          background: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: "1000"
        }}>
          <div style={{
            background: "white",
            borderRadius: "15px",
            padding: "30px",
            maxWidth: "600px",
            width: "90%",
            maxHeight: "80vh",
            overflowY: "auto"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ margin: "0", color: "#333" }}>Complaint Details</h2>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#666"
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Student Information</h4>
              <p style={{ margin: "5px 0", color: "#666" }}>
                <strong>Name:</strong> {selectedComplaint.firstName} {selectedComplaint.lastName}
              </p>
              <p style={{ margin: "5px 0", color: "#666" }}>
                <strong>Email:</strong> {selectedComplaint.email}
              </p>
              <p style={{ margin: "5px 0", color: "#666" }}>
                <strong>Phone:</strong> {selectedComplaint.phone}
              </p>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Complaint Details</h4>
              <p style={{ margin: "5px 0", color: "#666" }}>
                <strong>Subject:</strong> {selectedComplaint.subject}
              </p>
              <p style={{ margin: "5px 0", color: "#666" }}>
                <strong>Status:</strong> 
                <span style={{
                  marginLeft: "10px",
                  padding: "3px 8px",
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontWeight: "600",
                  backgroundColor: getStatusColor(selectedComplaint.status) + "20",
                  color: getStatusColor(selectedComplaint.status)
                }}>
                  {selectedComplaint.status}
                </span>
              </p>
              <p style={{ margin: "5px 0", color: "#666" }}>
                <strong>Priority:</strong>
                <span style={{
                  marginLeft: "10px",
                  padding: "3px 8px",
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontWeight: "600",
                  backgroundColor: getPriorityColor(selectedComplaint.priority) + "20",
                  color: getPriorityColor(selectedComplaint.priority)
                }}>
                  {selectedComplaint.priority}
                </span>
              </p>
              <p style={{ margin: "5px 0", color: "#666" }}>
                <strong>Submitted:</strong> {new Date(selectedComplaint.createdAt).toLocaleString()}
              </p>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Message</h4>
              <div style={{
                background: "#f8f9fa",
                padding: "15px",
                borderRadius: "8px",
                border: "1px solid #e9ecef"
              }}>
                {selectedComplaint.message}
              </div>
            </div>

            {selectedComplaint.adminNotes && (
              <div style={{ marginBottom: "20px" }}>
                <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Admin Notes</h4>
                <div style={{
                  background: "#e3f2fd",
                  padding: "15px",
                  borderRadius: "8px",
                  border: "1px solid #bbdefb"
                }}>
                  {selectedComplaint.adminNotes}
                </div>
              </div>
            )}

            <div style={{ marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Quick Actions</h4>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button
                  onClick={() => updateComplaintStatus(selectedComplaint._id, "In Progress")}
                  style={{
                    padding: "8px 16px",
                    backgroundColor: "#2196f3",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "14px"
                  }}
                >
                  🔄 Mark In Progress
                </button>
                <button
                  onClick={() => updateComplaintStatus(selectedComplaint._id, "Resolved")}
                  style={{
                    padding: "8px 16px",
                    backgroundColor: "#4caf50",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "14px"
                  }}
                >
                  ✅ Mark Resolved
                </button>
                <button
                  onClick={() => updateComplaintStatus(selectedComplaint._id, "Closed")}
                  style={{
                    padding: "8px 16px",
                    backgroundColor: "#9e9e9e",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "14px"
                  }}
                >
                  🔒 Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintManagement;
