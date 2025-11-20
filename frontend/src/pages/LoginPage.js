import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true); // Toggle between Login and Register
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    vehicleType: "two-wheeler", // Default for registration
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // --- Color Scheme Variables ---
  const colors = {
    primary: "#2f855a", // VoltGo Green
    primaryHover: "#256a48",
    secondary: "#007bff", // Link Blue
    background: "#f4f7f6",
    cardBg: "#ffffff",
    text: "#333333",
    textLight: "#666666",
    border: "#e0e0e0",
    error: "#c53030",
    success: "#2f855a",
  };

  // --- Handle Input Change ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- Handle Form Submit ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const url = `http://127.0.0.1:5001${endpoint}`;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      // --- Success Toast ---
      if (isLogin) {
        toast.success("Login Successful! Redirecting...", {
          position: "top-right",
          autoClose: 2000,
        });
        
        if (data.token) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          
          // Redirect after a short delay to let user see the toast
          setTimeout(() => {
            navigate("/"); 
          }, 1500);
        }
      } else {
        toast.success("Registration Successful! Please Login.", {
          position: "top-right",
        });
        setTimeout(() => setIsLogin(true), 2000);
      }

    } catch (err) {
      // --- Error Toast ---
      toast.error(err.message || "Login Failed. Please try again.", {
        position: "top-right",
      });
    } finally {
      setLoading(false);
    }
  };

  // --- Styles ---
  const styles = {
    container: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      backgroundColor: colors.background,
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      padding: "20px",
    },
    card: {
      backgroundColor: colors.cardBg,
      borderRadius: "12px",
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
      width: "100%",
      maxWidth: "400px",
      padding: "40px",
      textAlign: "center",
    },
    title: {
      color: colors.primary,
      fontSize: "28px",
      marginBottom: "10px",
      fontWeight: "bold",
    },
    subtitle: {
      color: colors.textLight,
      marginBottom: "30px",
      fontSize: "14px",
    },
    formGroup: {
      marginBottom: "20px",
      textAlign: "left",
    },
    label: {
      display: "block",
      marginBottom: "8px",
      color: colors.text,
      fontSize: "14px",
      fontWeight: "600",
    },
    input: {
      width: "100%",
      padding: "12px",
      borderRadius: "8px",
      border: `1px solid ${colors.border}`,
      fontSize: "16px",
      boxSizing: "border-box",
      outline: "none",
      transition: "border-color 0.3s",
    },
    select: {
      width: "100%",
      padding: "12px",
      borderRadius: "8px",
      border: `1px solid ${colors.border}`,
      fontSize: "16px",
      boxSizing: "border-box",
      backgroundColor: "white",
    },
    button: {
      width: "100%",
      padding: "14px",
      backgroundColor: colors.primary,
      color: "white",
      border: "none",
      borderRadius: "8px",
      fontSize: "16px",
      fontWeight: "bold",
      cursor: loading ? "not-allowed" : "pointer",
      transition: "background-color 0.3s",
      marginTop: "10px",
      opacity: loading ? 0.7 : 1,
    },
    toggleText: {
      marginTop: "20px",
      fontSize: "14px",
      color: colors.textLight,
    },
    link: {
      color: colors.secondary,
      cursor: "pointer",
      fontWeight: "600",
      textDecoration: "none",
      marginLeft: "5px",
    },
  };

  return (
    <div style={styles.container}>
      {/* Add the Toast Container here */}
      <ToastContainer />

      <div style={styles.card}>
        <h1 style={styles.title}>VoltGo</h1>
        <p style={styles.subtitle}>
          {isLogin ? "Welcome back! Please login to continue." : "Create an account to find charging stations."}
        </p>

        <form onSubmit={handleSubmit}>
          {/* Name field - Only for Registration */}
          {!isLogin && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>
          )}

          <div style={styles.formGroup}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="name@example.com"
              value={formData.email}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          {/* Vehicle Type - Only for Registration */}
          {!isLogin && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Vehicle Type</label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="two-wheeler">Two Wheeler</option>
                <option value="four-wheeler">Four Wheeler</option>
              </select>
            </div>
          )}

          <button 
            type="submit" 
            style={styles.button}
            onMouseOver={(e) => e.target.style.backgroundColor = colors.primaryHover}
            onMouseOut={(e) => e.target.style.backgroundColor = colors.primary}
          >
            {loading ? "Please wait..." : (isLogin ? "Sign In" : "Create Account")}
          </button>
        </form>

        <p style={styles.toggleText}>
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <span 
            style={styles.link} 
            onClick={() => {
              setIsLogin(!isLogin);
            }}
          >
            {isLogin ? "Register" : "Login"}
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;