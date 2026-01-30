"use client";

import Link from "next/link";
import ImageUpload from "./components/ImageUpload";
import Gallery from "./components/Gallery";

export default function Home() {
  return (
    <main className="container">
      {/* Navbar / Header Links */}
      <nav className="top-nav">
        <a
          href="https://github.com/mehulbhardwaj/civicMirror"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub 💻
        </a>
        <a
          href="https://reddit.com/r/imagineindia"
          target="_blank"
          rel="noopener noreferrer"
        >
          r/ImagineIndia 🇮🇳
        </a>
      </nav>

      <div className="hero">
        <h1 className="title">Imagine India 🇮🇳✨</h1>
        <p className="subtitle">
          A Collective Vision for our Urban Future.
          <br />
          <span style={{ fontSize: "0.9em", opacity: 0.8 }}>
            "Reimagining the possible."
          </span>
        </p>

        <div className="upload-section">
          <ImageUpload />
          <p className="privacy-note">
            🔒 Privacy First: Faces blurred. Interiors rejected.
          </p>
        </div>
      </div>

      <div className="how-it-works">
        <h2>🚀 Join the Art Movement</h2>
        <div className="steps-grid">
          <div className="step-card">
            <span className="step-number">1</span>
            <h3>Capture</h3>
            <p>Take a photo of a street or space that needs a new vision.</p>
          </div>
          <div className="step-card">
            <span className="step-number">2</span>
            <h3>Upload & Tag</h3>
            <p>
              Upload here or post on X/Twitter tagging <strong>@ImagineIndiaAI</strong> (coming soon).
              <br />
              Or join <strong>r/imagineindia</strong>.
            </p>
          </div>
          <div className="step-card">
            <span className="step-number">3</span>
            <h3>Reimagine</h3>
            <p>Our Vision AI paints a picture of what could be—clean, organized, and thriving.</p>
          </div>
        </div>
      </div>

      <div className="gallery-section">
        <h2>🖼️ Community Visions</h2>
        <Gallery />
      </div>

      <style jsx>{`
        .top-nav {
          display: flex;
          justify-content: flex-end;
          gap: 1.5rem;
          padding: 1rem 0;
          font-weight: 600;
        }
        .top-nav a {
          color: #16a34a;
          text-decoration: none;
        }
        .top-nav a:hover {
          text-decoration: underline;
        }
        .privacy-note {
          font-size: 0.8rem;
          color: #6b7280;
          margin-top: 1rem;
        }
        .how-it-works {
          margin-top: 4rem;
          text-align: left;
        }
        .how-it-works h2, .gallery-section h2 {
          text-align: center;
          font-size: 2rem;
          color: #16a34a;
          margin-bottom: 2rem;
        }
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
        }
        .step-card {
          background: white;
          padding: 2rem;
          border-radius: 12px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          position: relative;
          overflow: hidden;
        }
        .step-number {
          position: absolute;
          top: -10px;
          right: -10px;
          font-size: 5rem;
          font-weight: 800;
          color: rgba(22, 163, 74, 0.1);
          line-height: 1;
        }
        .gallery-section {
          margin-top: 5rem;
          margin-bottom: 5rem;
        }
        .placeholder-gallery {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }
        .gallery-item {
          background: rgba(255,255,255,0.5);
          padding: 2rem;
          border: 2px dashed #cbd5e1;
          border-radius: 8px;
          color: #64748b;
        }
      `}</style>
    </main>
  );
}
