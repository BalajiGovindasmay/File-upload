import React, { useState, useEffect } from "react";
import axios from "axios";
import "./FileManager.css"; // <-- Import external CSS

const API = "http://localhost:2000";

function FileManager() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState([]);

  // Upload File
  const handleUpload = async () => {
    if (!file) {
      setMessage("Please choose a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.post(`${API}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage("Uploaded successfully!");
      fetchFiles();
      setFile(null);
    } catch (error) {
      console.error(error);
      setMessage("Upload failed");
    }
  };

  const fetchFiles = async () => {
    try {
      const res = await axios.get(`${API}/files`);
      setFiles(res.data);
    } catch (error) {
      console.error("Error fetching files", error);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const downloadFile = (id) => {
    window.open(`${API}/download/${id}`, "_blank");
  };

  return (
    <div className="container">
      <h2 className="title">📁 File Upload System</h2>

      <div className="upload-box">
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          className="file-input"
        />
        <button onClick={handleUpload} className="upload-btn">
          Upload
        </button>
      </div>

      <p className="message">{message}</p>
      <hr className="divider" />
      <h3 className="subtitle">Uploaded Files</h3>

      {files.length === 0 && <p className="empty">No files uploaded yet.</p>}

      <ul className="file-list">
        {files.map((f) => (
          <li key={f.id} className="file-item">
            <div>
              <span className="file-name">{f.id}</span>
              <span className="file-size">
                ({(f.size / 1024).toFixed(2)} KB)
              </span>
            </div>
            <button className="download-btn" onClick={() => downloadFile(f.id)}>
              Download
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default FileManager;