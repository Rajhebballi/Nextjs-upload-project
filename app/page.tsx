"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export default function Home() {
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [gallery, setGallery] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);

  // Fetch full gallery
  const loadGallery = async () => {
    const res = await axios.get("/api/list");
    setGallery(res.data.urls);
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const handleUpload = async () => {
    if (!files || files.length === 0) {
      alert("Select files first!");
      return;
    }

    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));

    const res = await axios.post("/api/upload", formData, {
      onUploadProgress: (event) => {
        if (event.total) {
          const percent = Math.round((event.loaded * 100) / event.total);
          setProgress(percent);
        }
      },
    });

    setUploadedUrls(res.data.urls);
    setUploading(false);
    loadGallery();
  };

  const deleteImage = async (url: string) => {
    await axios.post("/api/delete", { url });
    loadGallery();
  };

  return (
    <div className="p-10 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Next.js + S3 Upload App</h1>

      {/* Drag & Drop Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          setFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed p-10 text-center rounded-lg mb-4 transition
        ${dragging ? "border-blue-500 bg-blue-50" : "border-gray-400"}`}
      >
        <p className="font-medium">Drag & Drop files here</p>
        <p className="text-gray-500 text-sm">or browse</p>

        <input
          type="file"
          multiple
          onChange={(e) => setFiles(e.target.files)}
          className="mt-3"
        />
      </div>

      <button
        onClick={handleUpload}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Upload
      </button>

      {/* Progress bar */}
      {uploading && (
        <div className="w-full bg-gray-300 h-4 rounded mt-4">
          <div
            className="bg-green-600 h-4 rounded"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Uploaded list */}
      {uploadedUrls.length > 0 && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold mb-2">Uploaded Now:</h2>
          <div className="grid grid-cols-3 gap-4">
            {uploadedUrls.map((url) => (
              <img key={url} src={url} className="rounded shadow" />
            ))}
          </div>
        </div>
      )}

      {/* Gallery */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-3">Gallery (All S3 Images)</h2>

        <div className="grid grid-cols-3 gap-4">
          {gallery.map((url) => (
            <div key={url} className="relative">
              <img src={url} className="rounded shadow w-full" />

              <button
                className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 text-xs rounded"
                onClick={() => deleteImage(url)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
