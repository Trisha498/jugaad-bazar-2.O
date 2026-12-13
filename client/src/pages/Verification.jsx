
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Clock3,
  XCircle,
  GraduationCap,
  Mail,
  IdCard,
  LoaderCircle,
  AlertCircle,
  LockKeyhole,
} from "lucide-react";

import api from "../services/api";
import "./Verification.css";

const Verification = () => {
  const [formData, setFormData] = useState({
    collegeEmail: "",
    studentId: "",
  });

  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchStatus = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/profile/verification");
      const data = response.data;

      const verificationData =
        data?.verification ||
        data?.data?.verification ||
        data?.data ||
        null;

      setVerification(verificationData);

      if (verificationData) {
        setFormData({
          collegeEmail: verificationData.collegeEmail || "",
          studentId: verificationData.studentId || "",
        });
      }
    } catch (err) {
      console.error("Verification status error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load verification status. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const collegeEmail = formData.collegeEmail.trim();
    const studentId = formData.studentId.trim();

    if (!collegeEmail || !studentId) {
      setError("Please enter both your college email and student ID.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/profile/verification", {
        collegeEmail,
        studentId,
      });

      setMessage(
        response.data?.message ||
          "Your verification request has been submitted successfully."
      );

      await fetchStatus();
    } catch (err) {
      console.error("Verification submission error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to submit your verification request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const status = String(
    verification?.status ||
      verification?.verificationStatus ||
      "unverified"
  ).toLowerCase();

  const getStatusDetails = () => {
    if (status === "verified" || status === "approved") {
      return {
        title: "Verified Student",
        description: "Your student identity has been verified.",
        icon: <CheckCircle2 size={22} />,
        className: "verification-status-approved",
        label: "Verified",
      };
    }

    if (status === "pending") {
      return {
        title: "Verification Pending",
        description:
          "Your verification request is waiting for admin approval.",
        icon: <Clock3 size={22} />,
        className: "verification-status-pending",
        label: "Pending",
      };
    }

    if (status === "rejected") {
      return {
        title: "Verification Rejected",
        description:
          verification?.rejectionReason ||
          "Your verification request was rejected. Please check your details.",
        icon: <XCircle size={22} />,
        className: "verification-status-rejected",
        label: "Rejected",
      };
    }

    return {
      title: "Not verified yet",
      description:
        "Submit your college details to request student verification.",
      icon: <ShieldCheck size={22} />,
      className: "verification-status-unverified",
      label: "Unverified",
    };
  };

  const statusDetails = getStatusDetails();

  if (loading) {
    return (
      <div className="verification-page">
        <div className="verification-loading">
          <LoaderCircle className="verification-spin" size={32} />
          <p>Loading verification details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="verification-page">
      <div className="verification-container">
        <Link to="/profile" className="verification-back">
          <ArrowLeft size={18} />
          Back to Profile
        </Link>

        <div className="verification-heading">
          <div className="verification-heading-icon">
            <GraduationCap size={30} />
          </div>

          <div>
            <span className="verification-eyebrow">
              STUDENT IDENTITY
            </span>

            <h1>College Verification</h1>

            <p>
              Build trust with other students on Jugaad Bazar.
            </p>
          </div>
        </div>

        {error && (
          <div className="verification-alert verification-alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="verification-alert verification-alert-success">
            <CheckCircle2 size={18} />
            <span>{message}</span>
          </div>
        )}

        <section
          className={`verification-status-card ${statusDetails.className}`}
        >
          <div className="verification-status-icon">
            {statusDetails.icon}
          </div>

          <div className="verification-status-content">
            <span className="verification-status-label">
              CURRENT STATUS
            </span>

            <h2>{statusDetails.title}</h2>
            <p>{statusDetails.description}</p>
          </div>

          <span className="verification-status-pill">
            {statusDetails.label}
          </span>
        </section>

        {status === "pending" ? (
          <div className="verification-pending-note">
            <Clock3 size={23} />
            <div>
              <h3>Request under review</h3>
              <p>
                Your student details have been submitted.
                Please wait for the admin to review your request.
              </p>
            </div>
          </div>
        ) : status === "verified" || status === "approved" ? (
          <div className="verification-success-note">
            <CheckCircle2 size={23} />
            <div>
              <h3>You're a verified student!</h3>
              <p>
                Your student identity is verified on Jugaad Bazar.
              </p>
            </div>
          </div>
        ) : (
          <section className="verification-form-card">
            <div className="verification-section-heading">
              <h2>Submit your student details</h2>
              <p>
                Enter your official college information accurately.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <label className="verification-field">
                <span>
                  <Mail size={16} />
                  College Email Address *
                </span>

                <input
                  type="email"
                  name="collegeEmail"
                  placeholder="yourname@college.edu"
                  value={formData.collegeEmail}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />

                <small>
                  Use an email address associated with your institution.
                </small>
              </label>

              <label className="verification-field">
                <span>
                  <IdCard size={16} />
                  Student ID / Registration Number *
                </span>

                <input
                  type="text"
                  name="studentId"
                  placeholder="Enter your student ID"
                  value={formData.studentId}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />
              </label>

              <div className="verification-privacy-note">
                <LockKeyhole size={17} />
                <p>
                  Your submitted details will be used for student
                  verification. Do not enter your password or other
                  sensitive account credentials.
                </p>
              </div>

              <button
                type="submit"
                className="verification-submit"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <LoaderCircle className="verification-spin" size={18} />
                    Submitting...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} />
                    Submit Verification Request
                  </>
                )}
              </button>
            </form>
          </section>
        )}

        <section className="verification-benefits">
          <h2>Why get verified?</h2>

          <div className="verification-benefit-grid">
            <div>
              <GraduationCap size={23} />
              <h3>Student identity</h3>
              <p>Show other members that you are a student.</p>
            </div>

            <div>
              <ShieldCheck size={23} />
              <h3>Build trust</h3>
              <p>Help create a more trusted campus marketplace.</p>
            </div>

            <div>
              <CheckCircle2 size={23} />
              <h3>Trusted community</h3>
              <p>Make campus transactions more reliable.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Verification;
