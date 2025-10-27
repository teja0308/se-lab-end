import axios from "axios";
import React, { useState } from "react";
import { toast } from "react-toastify";

const MessageForm = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleComplaint = async (e) => {
    e.preventDefault();
    
    if (!firstName || !lastName || !email || !phone || !subject || !message) {
      toast.error("Please fill in all required fields!");
      return;
    }

    setLoading(true);
    try {
      await axios
        .post(
          "http://localhost:4000/api/v1/complaint/submit",
          { firstName, lastName, email, phone, subject, message },
          {
            headers: { "Content-Type": "application/json" },
          }
        )
        .then((res) => {
          toast.success(res.data.message);
          setFirstName("");
          setLastName("");
          setEmail("");
          setPhone("");
          setSubject("");
          setMessage("");
        });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit complaint. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="container form-component message-form">
        <h2>Send Us A Complaint</h2>
        <p style={{ textAlign: "center", marginBottom: "30px", color: "#666", fontSize: "16px" }}>
          Have an issue or complaint? We're here to help! Fill out the form below and we'll get back to you as soon as possible.
        </p>
        <form onSubmit={handleComplaint}>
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
              placeholder="Subject *"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>
          <textarea
            rows={7}
            placeholder="Describe your complaint or issue in detail *"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
          <div style={{ justifyContent: "center", alignItems: "center" }}>
            <button type="submit" disabled={loading}>
              {loading ? "Submitting..." : "📝 Submit Complaint"}
            </button>
          </div>
        </form>
        <img src="/Vector.png" alt="vector" />
      </div>
    </>
  );
};

export default MessageForm;
