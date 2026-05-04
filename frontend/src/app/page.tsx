"use client";

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import IDCard from '@/components/IDCard';

const API_BASE_URL = "http://localhost:8000";

export default function Home() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [imagesUploaded, setImagesUploaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [barcodes, setBarcodes] = useState<Record<string, string>>({});

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', e.target.files[0]);

    try {
      const res = await axios.post(`${API_BASE_URL}/upload-excel`, formData);
      setEmployees(res.data.data);
      // Automatically trigger barcode generation for each employee
      generateBarcodes(res.data.data);
    } catch (err) {
      alert("Error uploading Excel file");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setLoading(true);
    const formData = new FormData();
    for (let i = 0; i < e.target.files.length; i++) {
      formData.append('files', e.target.files[i]);
    }

    try {
      await axios.post(`${API_BASE_URL}/upload-images`, formData);
      setImagesUploaded(true);
      alert("Images uploaded successfully!");
    } catch (err) {
      alert("Error uploading images");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateBarcodes = async (employeeList: any[]) => {
    const barcodeMap: Record<string, string> = {};
    for (const emp of employeeList) {
      const epf = emp["Epf No"];
      try {
        const res = await axios.get(`${API_BASE_URL}/generate-barcode/${epf}?type=qr`);
        barcodeMap[epf] = `${API_BASE_URL}${res.data.url}`;
      } catch (err) {
        console.error(`Error generating barcode for ${epf}`, err);
      }
    }
    setBarcodes(barcodeMap);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="container">
      <header>
        <h1>Employee ID Card Generator</h1>
        <h2>Generate professional portrait ID cards with barcodes</h2>
      </header>

      <section className="upload-grid">
        <div className="card">
          <h3>Step 1: Upload Excel Data</h3>
          <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1rem' }}>
            Upload the Excel file containing employee details.
          </p>
          <div className="upload-zone" onClick={() => document.getElementById('excel-input')?.click()}>
            <p>Click to select Excel file (.xlsx, .xls)</p>
            <input 
              id="excel-input" 
              type="file" 
              accept=".xlsx, .xls" 
              onChange={handleExcelUpload} 
              style={{ display: 'none' }} 
            />
          </div>
          {employees.length > 0 && (
            <p style={{ marginTop: '10px', color: 'green', fontWeight: 'bold' }}>
              ✓ {employees.length} employees loaded
            </p>
          )}
        </div>

        <div className="card">
          <h3>Step 2: Upload Profile Pictures</h3>
          <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1rem' }}>
            Select multiple images named with Epf No (e.g., 1463.jpg).
          </p>
          <div className="upload-zone" onClick={() => document.getElementById('image-input')?.click()}>
            <p>Click to select multiple images</p>
            <input 
              id="image-input" 
              type="file" 
              multiple 
              accept="image/*" 
              onChange={handleImageUpload} 
              style={{ display: 'none' }} 
            />
          </div>
          {imagesUploaded && (
            <p style={{ marginTop: '10px', color: 'green', fontWeight: 'bold' }}>
              ✓ Images ready
            </p>
          )}
        </div>
      </section>

      {employees.length > 0 && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3>Preview Gallery</h3>
            <button className="btn" onClick={handlePrint} disabled={loading}>
              Print All Cards
            </button>
          </div>

          <div className="id-card-container">
            {employees.map((emp, index) => (
              <IDCard 
                key={index} 
                employee={emp} 
                qrUrl={barcodes[emp["Epf No"]]}
                imageUrl={`${API_BASE_URL}/uploads/images/${emp["Epf No"]}.jpg`} // Assuming JPG
              />
            ))}
          </div>
        </section>
      )}

      {loading && (
        <div className="loading-overlay">
          <div className="loader">Processing...</div>
        </div>
      )}

      <style jsx>{`
        .loading-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(255, 255, 255, 0.8);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }
        .loader {
          font-weight: bold;
          font-size: 1.2rem;
          color: var(--primary);
        }
        h3 {
          margin-bottom: 0.5rem;
          color: var(--secondary);
        }
      `}</style>
    </main>
  );
}
