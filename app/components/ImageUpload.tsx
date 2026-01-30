"use client";

import { useState, ChangeEvent } from "react";
import Image from "next/image";
import { storage, db } from "@/lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { doc, onSnapshot } from "firebase/firestore";

export default function ImageUpload() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // AI Pipeline State
  const [aiStatus, setAiStatus] = useState<string>("idle"); // idle, processing, imagining, completed, failed
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [curatorNotes, setCuratorNotes] = useState<string[]>([]);
  const [visionPrompt, setVisionPrompt] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      // Reset state for new upload
      setAiStatus("idle");
      setResultUrl(null);
      setCuratorNotes([]);
      setVisionPrompt(null);
    }
  };

  const handleUpload = async () => {
    if (!imageFile) return;

    setUploading(true);
    setAiStatus("uploading");

    // Generate Unique ID (Logic must match backend unique ID derivation if possible, 
    // but backend uses filename.split('.')[0]. So we construct filename carefully.)
    const uniqueId = `${Date.now()}_${imageFile.name.replace(/\.[^/.]+$/, "")}`;
    const fullFileName = `${uniqueId}.${imageFile.name.split('.').pop()}`;

    const storageRef = ref(storage, `uploads/${fullFileName}`);
    const uploadTask = uploadBytesResumable(storageRef, imageFile);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      },
      (error) => {
        console.error("Upload failed details:", error);
        setUploading(false);
        setAiStatus("idle");

        if (error.code === 'storage/quota-exceeded' || error.message.includes("quota")) {
          alert("⚠️ Project Limit Reached: This is a community-funded art project. We need more resources to process images. Please check back later or contribute to keep Imagine India running.");
        } else if (error.code === 'storage/unauthorized') {
          alert("Upload failed: Unauthorized. Please check your API keys or rules.");
        } else if (error.code === 'storage/canceled') {
          alert("Upload failed: User canceled the upload.");
        } else if (error.code === 'storage/unknown') {
          alert("Upload failed: Unknown error occurred, inspect error.serverResponse");
        } else {
          alert(`Upload failed: ${error.message}`);
        }
      },
      () => {
        // Upload Success -> Start Listening to Firestore
        setUploading(false);
        setAiStatus("processing"); // Waiting for backend to pick it up

        console.log(`Listening for document: uploads/${uniqueId}`);
        const docRef = doc(db, "uploads", uniqueId);

        const unsubscribe = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            console.log("Firestore Update:", data);

            if (data.status) setAiStatus(data.status);
            if (data.curatorNotes) setCuratorNotes(data.curatorNotes);
            if (data.visionPrompt) setVisionPrompt(data.visionPrompt);

            if (data.status === "completed" && data.resultUrl) {
              setResultUrl(data.resultUrl);
              // unsubscribe(); // Optional: stop listening when done
            }
            if (data.status === "failed") {
              alert(`AI Error: ${data.error || "Unknown error"}`);
            }
          }
        });
      }
    );
  };

  return (
    <div className="upload-container">
      <div className="upload-box">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          id="file-upload"
          className="hidden-input"
        />
        <label htmlFor="file-upload" className="upload-label">
          {previewUrl ? (
            <div className="preview-wrapper">
              <Image
                src={previewUrl}
                alt="Preview"
                width={400}
                height={300}
                className="preview-image"
                style={{ objectFit: "cover" }}
              />
              <p className="change-text">Click to change image</p>
            </div>
          ) : (
            <div className="placeholder-text">
              <p>📸</p>
              <p>Click to upload or drag & drop</p>
              <span className="sub-text">Supports JPG, PNG</span>
            </div>
          )}
        </label>
      </div>

      {imageFile && aiStatus === 'idle' && (
        <button
          className="upload-btn"
          onClick={handleUpload}
          disabled={uploading}
        >
          {uploading ? `Uploading... ${Math.round(uploadProgress)}%` : "✨ Imagine"}
        </button>
      )}

      {/* Status Display */}
      {aiStatus !== 'idle' && aiStatus !== 'completed' && (
        <div className="status-box">
          <div className="spinner"></div>
          <p className="status-text">
            {aiStatus === 'uploading' && "Uploading to Cloud..."}
            {aiStatus === 'processing' && "The Curator is analyzing the scene..."}
            {aiStatus === 'imagining' && "Vision AI is painting the future..."}
            {aiStatus === 'failed' && "Process Failed."}
          </p>
          {curatorNotes.length > 0 && (
            <div className="notes">
              <small>Identified Issues:</small>
              <ul>{curatorNotes.map((n, i) => <li key={i}>{n}</li>)}</ul>
            </div>
          )}
        </div>
      )}

      {/* Result Display */}
      {aiStatus === 'completed' && resultUrl && (
        <div className="result-container">
          <h3>✨ Vision Realized</h3>
          <div className="comparison">
            <div className="img-card">
              <p>Original</p>
              {previewUrl && <img src={previewUrl} alt="Original" />}
            </div>
            <div className="arrow">👉</div>
            <div className="img-card">
              <p>Reimagined</p>
              <img src={resultUrl} alt="Vision" className="result-img" />
            </div>
          </div>
          <p className="vision-prompt">"{visionPrompt}"</p>
          <button className="reset-btn" onClick={() => window.location.reload()}>Imagine Another</button>
        </div>
      )}

      <style jsx>{`
        .upload-container {
          max-width: 800px;
          margin: 2rem auto;
          text-align: center;
        }
        .upload-box {
          border: 2px dashed #16a34a;
          border-radius: 12px;
          padding: 2rem;
          background: rgba(255, 255, 255, 0.5);
          cursor: pointer;
          transition: all 0.2s;
          max-width: 500px;
          margin: 0 auto;
        }
        .upload-box:hover {
          background: rgba(255, 255, 255, 0.8);
          border-color: #15803d;
        }
        .hidden-input { display: none; }
        .upload-label { cursor: pointer; display: block; }
        .placeholder-text p { margin: 0.5rem 0; font-size: 1.2rem; color: #4b5563; }
        .placeholder-text .sub-text { font-size: 0.9rem; color: #9ca3af; }
        .preview-image { border-radius: 8px; max-width: 100%; height: auto; }
        
        .upload-btn {
          margin-top: 1.5rem;
          padding: 1rem 2rem;
          background-color: #16a34a;
          color: white;
          border: none;
          border-radius: 50px;
          font-size: 1.1rem;
          font-weight: bold;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .upload-btn:hover { background-color: #15803d; }

        .status-box {
            margin-top: 2rem;
            padding: 2rem;
            background: #f0fdf4;
            border-radius: 12px;
            border: 1px solid #bbf7d0;
        }
        .status-text {
            font-size: 1.2rem;
            color: #15803d;
            font-weight: 600;
            margin-top: 1rem;
        }
        .spinner {
            border: 4px solid #f3f3f3;
            border-top: 4px solid #16a34a;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto;
        }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        
        .notes { text-align: left; margin-top: 1rem; max-width: 400px; margin-left: auto; margin-right: auto; }
        .notes ul { padding-left: 1.2rem; color: #4b5563; }

        .result-container {
            margin-top: 3rem;
            animation: fadeIn 1s;
        }
        .comparison {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 1rem;
            flex-wrap: wrap;
            margin-top: 1rem;
        }
        .img-card { flex: 1; min-width: 300px; }
        .img-card img { width: 100%; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
        .arrow { font-size: 2rem; }
        .vision-prompt {
            margin-top: 1.5rem;
            font-style: italic;
            color: #4b5563;
        }
        .reset-btn {
            margin-top: 2rem;
            padding: 0.8rem 1.5rem;
            background: transparent;
            border: 2px solid #16a34a;
            color: #16a34a;
            border-radius: 50px;
            cursor: pointer;
            font-weight: bold;
        }
        .reset-btn:hover { background: #16a34a; color: white; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
}
