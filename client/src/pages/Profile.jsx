
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Camera,
  Save,
  LoaderCircle,
  Package,
  ShieldCheck,
  MapPin,
  GraduationCap,
  Mail,
  Edit3,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Profile.css";

const getProfile = (data) =>
  data?.user ||
  data?.profile ||
  data?.data?.user ||
  data?.data?.profile ||
  data?.data ||
  data;

const API_ORIGIN = (
  api.defaults.baseURL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
  if (!image) return "";

  const path =
    typeof image === "string"
      ? image
      : image.url || image.path;

  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
};

function Profile() {
  const { user: authUser } = useAuth();
  const fileRef = useRef(null);

  const [profile, setProfile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    college: "",
    course: "",
    city: "",
    bio: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/profile/me");
        const data = getProfile(response.data);

        if (!active) return;

        setProfile(data);

        setForm({
          name: data?.name || "",
          college: data?.college || "",
          course: data?.course || "",
          city: data?.city || "",
          bio: data?.bio || "",
        });
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load your profile."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Your name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await api.patch("/profile/me", form);
      const updated = getProfile(response.data);

      setProfile((previous) => ({
        ...previous,
        ...updated,
        ...form,
      }));

      setEditing(false);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("avatar", file);

      const response = await api.patch(
        "/profile/avatar",
        formData
      );

      const updated = getProfile(response.data);

      setProfile((previous) => ({
        ...previous,
        ...updated,
      }));

      setMessage("Profile photo updated successfully.");
    } catch (err) {
      console.error(
        "Avatar upload error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to upload profile photo."
      );
    } finally {
      setUploading(false);
    }
  };

  const avatar = getImageUrl(
    profile?.avatar || authUser?.avatar
  );

  const verificationStatus =
    profile?.verificationStatus || "unverified";

  if (loading) {
    return (
      <main className="profile-page">
        <div className="profile-loading">
          <LoaderCircle className="profile-spin" size={32} />
          <p>Loading your profile...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <div className="profile-container">
        <header className="profile-page-heading">
          <div>
            <span className="profile-eyebrow">YOUR ACCOUNT</span>
            <h1>My Profile</h1>
            <p>
              Manage your student identity and account details.
            </p>
          </div>

          <Link
            to="/my-listings"
            className="profile-listings-link"
          >
            <Package size={17} />
            My Listings
          </Link>
        </header>

        {error && (
          <div className="profile-alert profile-alert-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {message && (
          <div className="profile-alert profile-alert-success">
            {message}
          </div>
        )}

        <section className="profile-card">
          <div className="profile-cover" />

          <div className="profile-main">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar">
                {avatar ? (
                  <img src={avatar} alt="Profile" />
                ) : (
                  <UserRound size={48} />
                )}
              </div>

              <button
                type="button"
                className="profile-camera-button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                aria-label="Upload profile photo"
              >
                {uploading ? (
                  <LoaderCircle
                    className="profile-spin"
                    size={16}
                  />
                ) : (
                  <Camera size={16} />
                )}
              </button>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleAvatarUpload}
              />
            </div>

            <div className="profile-identity">
              <h2>
                {profile?.name || authUser?.name || "Student"}
              </h2>

              <p>
                {profile?.email || authUser?.email}
              </p>

              <span className="profile-member-badge">
                <GraduationCap size={14} />
                Student Member
              </span>
            </div>

            <button
              type="button"
              className="profile-edit-button"
              onClick={() => {
                setEditing((previous) => !previous);
                setError("");
                setMessage("");
              }}
            >
              <Edit3 size={16} />
              {editing ? "Cancel editing" : "Edit Profile"}
            </button>
          </div>

          <div className="profile-information">
            <div className="profile-info-item">
              <GraduationCap size={19} />
              <div>
                <span>College</span>
                <strong>
                  {profile?.college || "Not added yet"}
                </strong>
              </div>
            </div>

            <div className="profile-info-item">
              <MapPin size={19} />
              <div>
                <span>City</span>
                <strong>
                  {profile?.city || "Not added yet"}
                </strong>
              </div>
            </div>

            <div className="profile-info-item">
              <Mail size={19} />
              <div>
                <span>Email</span>
                <strong>
                  {profile?.email || authUser?.email || "—"}
                </strong>
              </div>
            </div>

            <div className="profile-info-item">
              <ShieldCheck size={19} />
              <div>
                <span>Verification</span>
                <strong className="profile-verification-status">
                  {verificationStatus}
                </strong>
              </div>
            </div>
          </div>
        </section>

        {editing ? (
          <form
            className="profile-edit-form"
            onSubmit={handleSave}
          >
            <div className="profile-section-heading">
              <h2>Edit your details</h2>
              <p>
                Keep your student profile up to date.
              </p>
            </div>

            <div className="profile-form-grid">
              <label>
                Full name *
                <input
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  maxLength={80}
                  required
                />
              </label>

              <label>
                College / University
                <input
                  name="college"
                  value={form.college}
                  onChange={updateField}
                  maxLength={120}
                />
              </label>

              <label>
                Course
                <input
                  name="course"
                  value={form.course}
                  onChange={updateField}
                  maxLength={100}
                />
              </label>

              <label>
                City
                <input
                  name="city"
                  value={form.city}
                  onChange={updateField}
                  maxLength={80}
                />
              </label>

              <label className="profile-full-width">
                Bio
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={updateField}
                  rows={4}
                  maxLength={500}
                  placeholder="Tell other students a little about yourself..."
                />
                <small>
                  {form.bio.length}/500 characters
                </small>
              </label>
            </div>

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              {saving ? (
                <LoaderCircle
                  className="profile-spin"
                  size={18}
                />
              ) : (
                <Save size={18} />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        ) : (
          <section className="profile-bio-card">
            <h2>About Me</h2>

            <p>
              {profile?.bio || "You haven't added a bio yet."}
            </p>

            <p className="profile-course">
              <GraduationCap size={16} />
              {profile?.course || "Course not specified"}
            </p>
          </section>
        )}

        <section className="profile-verification-card">
          <div className="profile-verification-icon">
            <ShieldCheck size={24} />
          </div>

          <div className="profile-verification-content">
            <h3>Student Verification</h3>

            <p>
              Verify your student identity to build trust with
              other Jugaad Bazar members.
            </p>

            <span className={`profile-status-${verificationStatus}`}>
              Status: {verificationStatus}
            </span>
          </div>

          <Link
            to="/verification"
            className="profile-verify-link"
          >
            View Verification
          </Link>
        </section>
      </div>
    </main>
  );
}

export default Profile;
