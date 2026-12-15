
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
  CheckCircle2,
  Circle,
  Sparkles,
  ArrowRight,
  User,
  BookOpen,
  BarChart3,
  ShoppingBag,
  TrendingUp,
  ShoppingCart,
  ArrowUpRight,
  Star,
  Zap,
  Camera as CameraIcon,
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
  const editFormRef = useRef(null);

  const [profile, setProfile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    college: "",
    course: "",
    city: "",
    bio: "",
  });

  const [statistics, setStatistics] = useState({
    listings: 0,
    activeListings: 0,
    productsSold: 0,
    productsBought: 0,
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

        const stats =
          response.data?.statistics ||
          response.data?.data?.statistics ||
          {};

        if (!active) return;

        setProfile(data);

        setForm({
          name: data?.name || "",
          college: data?.college || "",
          course: data?.course || "",
          city: data?.city || "",
          bio: data?.bio || "",
        });

        setStatistics({
          listings: Number(stats.listings) || 0,
          activeListings: Number(stats.activeListings) || 0,
          productsSold: Number(stats.productsSold) || 0,
          productsBought: Number(stats.productsBought) || 0,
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

  // Smooth scroll to edit form
  const scrollToEditForm = () => {
    setEditing(true);
    setError("");
    setMessage("");

    setTimeout(() => {
      editFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 150);
  };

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

  const displayName =
    profile?.name || authUser?.name || "Student";

  const displayEmail =
    profile?.email || authUser?.email || "";

  const verificationStatus =
    profile?.verificationStatus || "unverified";

  const completionItems = [
    {
      label: "Full Name",
      description: "Your student identity",
      icon: User,
      completed: Boolean(form.name.trim()),
    },
    {
      label: "Profile Photo",
      description: "Add a personal photo",
      icon: Camera,
      completed: Boolean(avatar),
    },
    {
      label: "College / University",
      description: "Where you study",
      icon: GraduationCap,
      completed: Boolean(form.college.trim()),
    },
    {
      label: "Course",
      description: "Your academic course",
      icon: BookOpen,
      completed: Boolean(form.course.trim()),
    },
    {
      label: "City",
      description: "Your current location",
      icon: MapPin,
      completed: Boolean(form.city.trim()),
    },
    {
      label: "About Me / Bio",
      description: "Introduce yourself",
      icon: Edit3,
      completed: Boolean(form.bio.trim()),
    },
  ];

  const completedCount = completionItems.filter(
    (item) => item.completed
  ).length;

  const completionPercentage = Math.round(
    (completedCount / completionItems.length) * 100
  );

  const circumference = 2 * Math.PI * 48;

  const progressOffset =
    circumference -
    (completionPercentage / 100) * circumference;

  const activityCards = [
    {
      title: "Total Listings",
      value: statistics.listings,
      description: "Products you've listed",
      icon: Package,
      className: "listings",
      number: "01",
    },
    {
      title: "Active Listings",
      value: statistics.activeListings,
      description: "Currently available",
      icon: TrendingUp,
      className: "active",
      number: "02",
    },
    {
      title: "Products Sold",
      value: statistics.productsSold,
      description: "Successfully completed sales",
      icon: ShoppingBag,
      className: "sold",
      number: "03",
    },
    {
      title: "Products Bought",
      value: statistics.productsBought,
      description: "Successfully completed purchases",
      icon: ShoppingCart,
      className: "bought",
      number: "04",
    },
  ];

  if (loading) {
    return (
      <main className="profile-page">
        <div className="profile-loading">
          <LoaderCircle className="profile-spin" size={32} />
          <p>Getting your profile ready...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page profile-page-modern">
      <div className="profile-container profile-shell">

        {/* TOP HEADER */}
        <header className="profile-topbar">
          <div className="profile-topbar-copy">
            <span className="profile-eyebrow">
              <span className="profile-eyebrow-dot" />
              THE STUDENT SPACE
            </span>

            <h1>
              Your space.
              <span> Your story.</span>
            </h1>

            <p>
              Your campus identity, marketplace activity and everything
              that makes you you.
            </p>
          </div>

          <Link
            to="/my-listings"
            className="profile-listings-link profile-topbar-button"
          >
            <Package size={17} />
            My Listings
            <ArrowUpRight size={16} />
          </Link>
        </header>

        {/* ALERTS */}
        {error && (
          <div className="profile-alert profile-alert-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {message && (
          <div className="profile-alert profile-alert-success">
            <CheckCircle2 size={18} />
            {message}
          </div>
        )}

        {/* PROFILE HERO */}
        <section className="profile-hero">
          <div className="profile-hero-art">
            <div className="profile-hero-orb profile-hero-orb-one" />
            <div className="profile-hero-orb profile-hero-orb-two" />

            <div className="profile-hero-art-label">
              <Zap size={14} />
              CAMPUS. COMMUNITY. COMMERCE.
            </div>

            <span className="profile-hero-number">JB.</span>
          </div>

          <div className="profile-hero-content">
            <div className="profile-hero-main">
              <div className="profile-avatar-wrapper profile-avatar-modern">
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
                    <CameraIcon size={16} />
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

              <div className="profile-identity profile-identity-modern">
                <span className="profile-identity-kicker">
                  YOUR CAMPUS IDENTITY
                </span>

                <h2>{displayName}</h2>
                <p>{displayEmail}</p>

                <div className="profile-hero-tags">
                  <span className="profile-member-badge">
                    <GraduationCap size={14} />
                    Student Member
                  </span>

                  <span className="profile-hero-status">
                    <span />
                    Member profile
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="profile-edit-button profile-edit-modern"
                onClick={() => {
                  if (editing) {
                    setEditing(false);
                  } else {
                    scrollToEditForm();
                  }
                }}
              >
                <Edit3 size={16} />
                {editing ? "Cancel" : "Edit Profile"}
              </button>
            </div>

            <div className="profile-hero-divider" />

            <div className="profile-quick-info">
              <div className="profile-quick-info-item">
                <span className="profile-quick-info-icon">
                  <GraduationCap size={18} />
                </span>
                <div>
                  <small>COLLEGE</small>
                  <strong>{profile?.college || "Add your college"}</strong>
                </div>
              </div>

              <div className="profile-quick-info-item">
                <span className="profile-quick-info-icon">
                  <BookOpen size={18} />
                </span>
                <div>
                  <small>COURSE</small>
                  <strong>{profile?.course || "Add your course"}</strong>
                </div>
              </div>

              <div className="profile-quick-info-item">
                <span className="profile-quick-info-icon">
                  <MapPin size={18} />
                </span>
                <div>
                  <small>LOCATION</small>
                  <strong>{profile?.city || "Add your city"}</strong>
                </div>
              </div>

              <div className="profile-quick-info-item">
                <span className="profile-quick-info-icon">
                  <Mail size={18} />
                </span>
                <div>
                  <small>EMAIL ADDRESS</small>
                  <strong>{displayEmail || "Not available"}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="profile-hero-bottom">
            <div>
              <span className="profile-hero-bottom-label">
                YOUR MEMBERSHIP
              </span>
              <strong>Part of something bigger.</strong>
            </div>

            <div className="profile-hero-bottom-mark">
              <Star size={15} fill="currentColor" />
              JUGAAD BAZAR
            </div>
          </div>
        </section>

        {/* MAIN CONTENT GRID */}
        <div className="profile-content-grid">

          {/* LEFT COLUMN */}
          <div className="profile-main-column">

            {/* ACTIVITY */}
            <section className="profile-activity-section profile-activity-modern">
              <div className="profile-section-topline">
                <div>
                  <span className="profile-activity-kicker">
                    YOUR MARKETPLACE JOURNEY
                  </span>
                  <h2>Making moves.</h2>
                  <p>
                    Your activity, your impact, your marketplace story.
                  </p>
                </div>

                <div className="profile-activity-heading-icon">
                  <BarChart3 size={23} />
                </div>
              </div>

              <div className="profile-activity-grid">
                {activityCards.map((item) => {
                  const ItemIcon = item.icon;

                  return (
                    <article
                      className={`profile-activity-card ${item.className}`}
                      key={item.title}
                    >
                      <div className="profile-activity-card-top">
                        <div className="profile-activity-icon">
                          <ItemIcon size={21} />
                        </div>

                        <span className="profile-activity-number">
                          {item.number}
                        </span>
                      </div>

                      <div className="profile-activity-value">
                        {item.value}
                      </div>

                      <div className="profile-activity-label">
                        {item.title}
                      </div>

                      <p className="profile-activity-description">
                        {item.description}
                      </p>

                      <div className="profile-activity-card-bottom">
                        <span />
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="profile-activity-note">
                <ShieldCheck size={16} />
                <span>
                  Only completed transactions count as bought or sold.
                  Your marketplace statistics reflect actual activity.
                </span>
              </div>
            </section>

            {/* PROFILE COMPLETION */}
            <section className="profile-completion-card">
              <div className="profile-completion-top">
                <div className="profile-completion-heading">
                  <span className="profile-completion-kicker">
                    PROFILE STRENGTH
                  </span>

                  <h2>Make your profile stand out.</h2>

                  <p>
                    A complete profile helps other students know
                    and trust you better.
                  </p>
                </div>

                <div className="profile-completion-sparkle">
                  <Sparkles size={23} />
                </div>
              </div>

              <div className="profile-completion-layout">
                <div className="profile-completion-progress">
                  <div className="profile-progress-ring">
                    <svg
                      viewBox="0 0 112 112"
                      className="profile-progress-svg"
                      aria-hidden="true"
                    >
                      <circle
                        className="profile-progress-ring-track"
                        cx="56"
                        cy="56"
                        r="48"
                      />

                      <circle
                        className="profile-progress-ring-fill"
                        cx="56"
                        cy="56"
                        r="48"
                        strokeDasharray={circumference}
                        strokeDashoffset={progressOffset}
                      />
                    </svg>

                    <div className="profile-progress-ring-content">
                      <strong>{completionPercentage}%</strong>
                      <span>COMPLETE</span>
                    </div>
                  </div>

                  <div className="profile-progress-message">
                    <strong>
                      {completionPercentage === 100
                        ? "Amazing work!"
                        : completionPercentage >= 70
                        ? "Almost there!"
                        : "Let's get started!"}
                    </strong>

                    <span>
                      {completedCount} of {completionItems.length} steps completed
                    </span>
                  </div>

                  <div className="profile-progress-mini-track">
                    <div
                      style={{
                        width: `${completionPercentage}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="profile-completion-checklist">
                  <div className="profile-checklist-heading">
                    <div>
                      <h3>Your profile checklist</h3>
                      <p>Small steps make a complete profile.</p>
                    </div>

                    <span>
                      {completionItems.length - completedCount} LEFT
                    </span>
                  </div>

                  <div className="profile-completion-grid">
                    {completionItems.map((item) => {
                      const ItemIcon = item.icon;

                      return (
                        <div
                          className={`profile-completion-item ${
                            item.completed ? "completed" : "pending"
                          }`}
                          key={item.label}
                        >
                          <div className="profile-completion-item-icon">
                            <ItemIcon size={18} />
                          </div>

                          <div className="profile-completion-item-text">
                            <strong>{item.label}</strong>
                            <span>{item.description}</span>
                          </div>

                          <div className="profile-completion-item-status">
                            {item.completed ? (
                              <CheckCircle2 size={19} />
                            ) : (
                              <Circle size={19} />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {completionPercentage < 100 && (
                <div className="profile-completion-footer">
                  <div>
                    <Sparkles size={17} />
                    <span>
                      You're just {completionItems.length - completedCount} steps
                      away from a complete profile.
                    </span>
                  </div>

                  <button
                    type="button"
                    className="profile-completion-action"
                    onClick={scrollToEditForm}
                  >
                    Complete Profile
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </section>

            {/* EDIT FORM OR BIO */}
            {editing ? (
              <form
                ref={editFormRef}
                className="profile-edit-form"
                onSubmit={handleSave}
                style={{ scrollMarginTop: "100px" }}
              >
                <div className="profile-section-heading">
                  <span className="profile-completion-kicker">
                    PERSONAL DETAILS
                  </span>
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
              <section className="profile-bio-card profile-bio-modern">
                <div className="profile-bio-heading">
                  <div>
                    <span className="profile-completion-kicker">
                      THE PERSON BEHIND THE PROFILE
                    </span>
                    <h2>A little about me.</h2>
                  </div>

                  <div className="profile-bio-icon">
                    <UserRound size={21} />
                  </div>
                </div>

                <p>
                  {profile?.bio || "Your story starts here. Add a bio to introduce yourself to other students."}
                </p>

                <div className="profile-bio-course">
                  <GraduationCap size={17} />
                  {profile?.course || "Course not specified"}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="profile-side-column">

            <section className="profile-side-card profile-side-completion">
              <div className="profile-side-card-top">
                <span>PROFILE SCORE</span>
                <Sparkles size={18} />
              </div>

              <div className="profile-side-score">
                {completionPercentage}
                <small>%</small>
              </div>

              <div className="profile-side-track">
                <span
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>

              <p>
                {completionPercentage === 100
                  ? "Your profile is looking great."
                  : "Complete your profile to build a stronger student identity."}
              </p>

              <button
                type="button"
                onClick={scrollToEditForm}
              >
                Improve profile <ArrowRight size={15} />
              </button>
            </section>

            <section className="profile-side-card profile-verification-card">
              <div className="profile-verification-icon">
                <ShieldCheck size={24} />
              </div>

              <div className="profile-verification-content">
                <span className="profile-side-kicker">
                  TRUST & SAFETY
                </span>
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
                <ArrowRight size={15} />
              </Link>
            </section>

            <section className="profile-side-promo">
              <div className="profile-side-promo-icon">
                <ShoppingBag size={22} />
              </div>

              <span>YOUR NEXT MOVE</span>
              <h3>Got something to sell?</h3>
              <p>
                Give your unused stuff a second life with another student.
              </p>

              <Link to="/my-listings">
                Explore your listings <ArrowUpRight size={16} />
              </Link>

              <div className="profile-side-promo-decoration">
                JB.
              </div>
            </section>

          </aside>
        </div>

        <footer className="profile-page-footer">
          <span>MADE FOR STUDENTS, BY STUDENTS.</span>
          <span>JUGAAD BAZAR <Star size={12} fill="currentColor" /></span>
        </footer>

      </div>
    </main>
  );
}

export default Profile;
