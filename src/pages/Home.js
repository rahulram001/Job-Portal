import React from "react";
import { Link, useNavigate } from "react-router-dom";
import JobCard from "../components/JobCard";
import { jobService } from "../services/jobService"; // Direct backend API call
import "../styles/pages.css";
const Home = () => {
  const [featuredJobs, setFeaturedJobs] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [notification, setNotification] = React.useState("");
  const [showTick, setShowTick] = React.useState(false);
  const [expandedJobId, setExpandedJobId] = React.useState(null);
  const navigate = useNavigate();

  React.useEffect(() => {
    const loadFeaturedJobs = async () => {
      try {
        let jobs = await jobService.getFeaturedJobs();
        // Ensure requirements is always an array for JobCard
        jobs = jobs.map((job) => ({
          ...job,
          requirements: Array.isArray(job.requirements)
            ? job.requirements
            : typeof job.requirements === "string"
            ? job.requirements.split("\n").map((r) => r.trim()).filter((r) => r)
            : [],
        }));
        setFeaturedJobs(jobs);
      } catch (error) {
        console.error("Error loading featured jobs:", error);
      } finally {
        setLoading(false);
      }
    };

    loadFeaturedJobs();
  }, []);

  const handleApply = async (job) => {
    try {
      // Store applied job for admin (API call)
      await jobService.applyToJob(job.id);
      setNotification(`You have applied to "${job.title}"`);
      setShowTick(true);
      setTimeout(() => {
        setNotification("");
        setShowTick(false);
      }, 2000);
    } catch (error) {
      // Do not show any error notification
      setShowTick(false);
    }
  };

  // Remove navigation for view details, just expand/collapse job card
  const handleViewDetails = (job) => {
    setExpandedJobId((prev) => (prev === job.id ? null : job.id));
  };

  return (
    <div
      className="home-page"
      style={{ background: "#f8fafc", minHeight: "100vh" }}
    >
      {/* Notification overlay, styled like JobSearch.js */}
      {notification && (
        <div
          className="notification creative-notification"
          style={{
            position: "fixed",
            top: 30,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fff",
            color: "#43a047",
            boxShadow: "0 2px 12px rgba(67,160,71,0.15)",
            borderRadius: 12,
            padding: "16px 32px",
            fontWeight: 600,
            fontSize: 18,
            display: "flex",
            alignItems: "center",
            zIndex: 1000,
            transition: "all 0.3s",
          }}
        >
          {showTick && (
            <span className="tick-icon" style={{ marginRight: 12 }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#43a047">
                <circle cx="12" cy="12" r="12" fill="#e0ffe0" />
                <path
                  d="M7 13l3 3 7-7"
                  stroke="#43a047"
                  strokeWidth="2.5"
                  fill="none"
                />
              </svg>
            </span>
          )}
          {notification}
        </div>
      )}

      {/* Hero Section */}
      <section
        className="hero"
        style={{
          background: "linear-gradient(90deg,#43a047 0%,#388e3c 100%)",
          color: "#fff",
          padding: "64px 0 48px 0",
          textAlign: "center",
        }}
      >
        <div className="hero-content">
          <h1 style={{ fontSize: "3rem", fontWeight: 700, marginBottom: 16 }}>
            Find Your Dream Job
          </h1>
          <p style={{ fontSize: "1.25rem", marginBottom: 32 }}>
            Connect with top companies and discover amazing career opportunities
          </p>
          <div
            className="hero-actions"
            style={{ display: "flex", justifyContent: "center", gap: 20 }}
          >
            <Link
              to="/seeker/register"
              className="btn btn-primary btn-lg"
              style={{
                background: "#fff",
                color: "#43a047",
                borderRadius: 8,
                fontWeight: 600,
                padding: "12px 32px",
                boxShadow: "0 2px 8px rgba(67,160,71,0.15)",
              }}
            >
              Get Started
            </Link>
            <Link
              to="/seeker/jobs"
              className="btn btn-outline btn-lg"
              style={{
                background: "transparent",
                color: "#fff",
                border: "2px solid #fff",
                borderRadius: 8,
                fontWeight: 600,
                padding: "12px 32px",
              }}
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section
        className="stats"
        style={{ background: "#fff", padding: "32px 0" }}
      >
        <div
          className="stats-container"
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 40,
            flexWrap: "wrap",
          }}
        >
          <div
            className="stat-item"
            style={{
              background: "#e0ffe0",
              borderRadius: 10,
              padding: "24px 32px",
              textAlign: "center",
              minWidth: 160,
              boxShadow: "0 1px 6px rgba(67,160,71,0.08)",
            }}
          >
            <h3 style={{ fontSize: "2rem", color: "#43a047", margin: 0 }}>
              10,000+
            </h3>
            <p style={{ margin: 0, color: "#388e3c" }}>Active Jobs</p>
          </div>
          <div
            className="stat-item"
            style={{
              background: "#e0ffe0",
              borderRadius: 10,
              padding: "24px 32px",
              textAlign: "center",
              minWidth: 160,
              boxShadow: "0 1px 6px rgba(67,160,71,0.08)",
            }}
          >
            <h3 style={{ fontSize: "2rem", color: "#43a047", margin: 0 }}>
              5,000+
            </h3>
            <p style={{ margin: 0, color: "#388e3c" }}>Companies</p>
          </div>
          <div
            className="stat-item"
            style={{
              background: "#e0ffe0",
              borderRadius: 10,
              padding: "24px 32px",
              textAlign: "center",
              minWidth: 160,
              boxShadow: "0 1px 6px rgba(67,160,71,0.08)",
            }}
          >
            <h3 style={{ fontSize: "2rem", color: "#43a047", margin: 0 }}>
              50,000+
            </h3>
            <p style={{ margin: 0, color: "#388e3c" }}>Job Seekers</p>
          </div>
          <div
            className="stat-item"
            style={{
              background: "#e0ffe0",
              borderRadius: 10,
              padding: "24px 32px",
              textAlign: "center",
              minWidth: 160,
              boxShadow: "0 1px 6px rgba(67,160,71,0.08)",
            }}
          >
            <h3 style={{ fontSize: "2rem", color: "#43a047", margin: 0 }}>
              95%
            </h3>
            <p style={{ margin: 0, color: "#388e3c" }}>Success Rate</p>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="featured-jobs" style={{ padding: "48px 0" }}>
        <div className="container">
          <h2
            style={{
              fontSize: "2.25rem",
              fontWeight: 700,
              color: "#43a047",
              marginBottom: 8,
            }}
          >
            Featured Jobs
          </h2>
          <p style={{ color: "#555", marginBottom: 32 }}>
            Discover the latest opportunities from top companies
          </p>

          {loading ? (
            <div
              className="loading"
              style={{ color: "#43a047", fontWeight: 600 }}
            >
              Loading featured jobs...
            </div>
          ) : (
            <div
              className="jobs-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: 32,
              }}
            >
              {featuredJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onApply={handleApply}
                  onViewDetails={() => handleViewDetails(job)}
                  expanded={expandedJobId === job.id}
                />
              ))}
            </div>
          )}

          <div className="text-center" style={{ marginTop: 32 }}>
            <Link
              to="/seeker/jobs"
              className="btn btn-primary"
              style={{
                background: "#43a047",
                color: "#fff",
                borderRadius: 8,
                fontWeight: 600,
                padding: "12px 32px",
                boxShadow: "0 2px 8px rgba(67,160,71,0.15)",
              }}
            >
              View All Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="cta"
        style={{
          background: "linear-gradient(90deg,#43a047 0%,#388e3c 100%)",
          color: "#fff",
          padding: "48px 0",
          textAlign: "center",
        }}
      >
        <div className="cta-content">
          <h2 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: 12 }}>
            Ready to Get Started?
          </h2>
          <p style={{ fontSize: "1.15rem", marginBottom: 28 }}>
            Join thousands of professionals who found their dream jobs with us
          </p>
          <div
            className="cta-actions"
            style={{ display: "flex", justifyContent: "center", gap: 20 }}
          >
            <Link
              to="/seeker/register"
              className="btn btn-primary btn-lg"
              style={{
                background: "#fff",
                color: "#43a047",
                borderRadius: 8,
                fontWeight: 600,
                padding: "12px 32px",
                boxShadow: "0 2px 8px rgba(67,160,71,0.15)",
              }}
            >
              Find Jobs
            </Link>
            <Link
              to="/employer/dashboard"
              className="btn btn-outline btn-lg"
              style={{
                background: "transparent",
                color: "#fff",
                border: "2px solid #fff",
                borderRadius: 8,
                fontWeight: 600,
                padding: "12px 32px",
              }}
            >
              Post Jobs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

