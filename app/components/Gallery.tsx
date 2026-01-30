"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, orderBy, limit, onSnapshot } from "firebase/firestore";

interface GalleryItem {
  id: string;
  originalUrl: string;
  resultUrl: string;
  visionPrompt: string;
  completedAt: any;
}

export default function Gallery() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "uploads"),
      where("status", "==", "completed"),
      orderBy("completedAt", "desc"),
      limit(9)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newItems: GalleryItem[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        newItems.push({
          id: doc.id,
          originalUrl: data.originalUrl || "",
          resultUrl: data.resultUrl,
          visionPrompt: data.visionPrompt || "",
          completedAt: data.completedAt,
        });
      });
      setItems(newItems);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="gallery-loading">
        <p>Loading community visions...</p>
        <style jsx>{`
          .gallery-loading {
            text-align: center;
            padding: 2rem;
            color: #6b7280;
          }
        `}</style>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="gallery-empty">
        <p>🌱 No visions yet. Be the first to imagine!</p>
        <style jsx>{`
          .gallery-empty {
            text-align: center;
            padding: 3rem;
            background: rgba(255,255,255,0.5);
            border: 2px dashed #cbd5e1;
            border-radius: 12px;
            color: #64748b;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="gallery-grid">
      {items.map((item) => (
        <div key={item.id} className="gallery-card">
          <div className="comparison">
            {item.originalUrl && (
              <div className="img-half">
                <span className="label">Before</span>
                <img src={item.originalUrl} alt="Original" />
              </div>
            )}
            <div className="img-half">
              <span className="label">After</span>
              <img src={item.resultUrl} alt="Reimagined" />
            </div>
          </div>
          <p className="vision-text">"{item.visionPrompt?.slice(0, 80)}..."</p>
        </div>
      ))}

      <style jsx>{`
        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 1.5rem;
        }
        .gallery-card {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s;
        }
        .gallery-card:hover {
          transform: translateY(-4px);
        }
        .comparison {
          display: flex;
          gap: 2px;
        }
        .img-half {
          flex: 1;
          position: relative;
        }
        .img-half img {
          width: 100%;
          height: 180px;
          object-fit: cover;
        }
        .label {
          position: absolute;
          top: 8px;
          left: 8px;
          background: rgba(0,0,0,0.6);
          color: white;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 0.7rem;
          font-weight: 600;
        }
        .vision-text {
          padding: 0.75rem 1rem;
          font-size: 0.8rem;
          color: #4b5563;
          font-style: italic;
          margin: 0;
        }
      `}</style>
    </div>
  );
}
