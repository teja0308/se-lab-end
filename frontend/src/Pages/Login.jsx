import axios from "axios";
import React, { useContext, useState } from "react";
import { toast } from "react-toastify";
import { Context } from "../main";
import { Link, useNavigate, Navigate } from "react-router-dom";

const Login = () => {
  const { isAuthenticated, setIsAuthenticated, setUser } = useContext(Context);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Patient");

  const navigateTo = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/user/login",
        { email, password, role },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );

      console.log("Login successful:", data);
      toast.success(data.message);
      setIsAuthenticated(true);
      setUser(data.user);

      // Redirect based on user role
      console.log("User role:", data.user.role);
      if (data.user.role === "Doctor") {
        console.log("Redirecting to doctor dashboard...");
        navigateTo("/doctor-dashboard");
      } else if (data.user.role === "Admin") {
        console.log("Redirecting to admin dashboard...");
        navigateTo("/dashboard");
      } else {
        console.log("Redirecting to home...");
        navigateTo("/");
      }
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };

  if (isAuthenticated) { return <Navigate to={"/"} />; }

  return (
    <>
      <div className="container form-component login-form">
        <h2>Sign In</h2>
        <p>Please Login To Continue</p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Placeat culpa
          voluptas expedita itaque ex, totam ad quod error?
        </p>
        <form onSubmit={handleLogin}>
          <select 
            value={role} 
            onChange={(e) => setRole(e.target.value)}
            style={{ padding: '12px', marginBottom: '10px', borderRadius: '5px', border: '1px solid #ddd' }}
          >
            <option value="Patient">Patient (Student)</option>
            <option value="Doctor">Doctor</option>
            <option value="Admin">Admin</option>
          </select>
          <input
            type="text"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div
            style={{
              gap: "10px",
              justifyContent: "flex-end",
              flexDirection: "row",
            }}
          >
            <p style={{ marginBottom: 0 }}>Not Registered?</p>
            <Link
              to={"/register"}
              style={{ textDecoration: "none", color: "#271776ca" }}
            >
              Register Now
            </Link>
          </div>
          <div style={{ justifyContent: "center", alignItems: "center" }}>
            <button type="submit">Login</button>
          </div>
        </form>
      </div>
    </>
  );
};

export default Login;
