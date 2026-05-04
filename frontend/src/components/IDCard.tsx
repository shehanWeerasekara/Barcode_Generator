"use client";

import React from 'react';

interface Employee {
  "Epf No": number | string;
  "Name With Initial": string;
  "Home Address"?: string;
  "Date Joined"?: string;
  "Designation"?: string;
  email?: string;
  phone?: string;
}

interface IDCardProps {
  employee: Employee;
  qrUrl?: string;
  imageUrl?: string;
}

const IDCard: React.FC<IDCardProps> = ({ employee, qrUrl, imageUrl }) => {
  return (
    <div className="id-card-pair">
      {/* Front Side */}
      <div className="id-card">
        <div className="id-card-front">
          <div className="logo-section">
            <img src="/logo.png" alt="Winterquilts" className="logo-img" />
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>WINTERQUILTS</div>
              <div style={{ fontSize: '0.6rem', opacity: 0.8 }}>GROUP</div>
            </div>
          </div>

          <div className="photo-section">
            <img 
              src={imageUrl || "/placeholder-user.png"} 
              alt={employee["Name With Initial"]} 
              className="photo-img" 
            />
          </div>

          <div className="employee-info">
            <div className="employee-name">{employee["Name With Initial"]}</div>
            <div className="employee-designation">{employee["Designation"] || "Employee"}</div>
            
            <div className="details-grid">
              <span className="detail-label">ID No</span>
              <span>: {employee["Epf No"]}</span>
              
              <span className="detail-label">Email</span>
              <span>: {employee.email || `${employee["Epf No"]}@winterquilts.com`}</span>
              
              <span className="detail-label">Phone</span>
              <span>: {employee.phone || "011-XXXXXXX"}</span>
            </div>
          </div>
          
          <div style={{ marginTop: 'auto', textAlign: 'center', fontSize: '0.6rem', opacity: 0.5 }}>
            WWW.WINTERQUILTSGROUP.COM
          </div>
        </div>
      </div>

      {/* Back Side */}
      <div className="id-card">
        <div className="id-card-back">
          <div className="back-header">
            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>COMPANY NAME</div>
            <div style={{ fontSize: '0.6rem' }}>SLOGAN LOREM IPSUM</div>
          </div>

          <div style={{ textAlign: 'center', fontSize: '0.8rem', padding: '0 10px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '10px' }}>TERM AND CONDITION</div>
            <p style={{ fontSize: '0.65rem', color: '#666', lineHeight: '1.4' }}>
              This card is the property of Winterquilts (Pvt.) Ltd. If found please return to 
              Abhyapura Pulasthigama. Tel: 027-4599800
            </p>
          </div>

          <div className="qr-section">
            <div style={{ fontSize: '0.7rem', fontWeight: 'bold', marginBottom: '5px' }}>Thank you</div>
            <img src={qrUrl || "/placeholder-qr.png"} alt="QR Code" className="qr-code" />
            <div style={{ fontSize: '0.6rem', marginTop: '5px', color: '#0052cc' }}>Tap Here</div>
          </div>

          <div className="signature-section">
            <div className="signature-box">
              <div className="signature-line"></div>
              <div className="signature-label">Holder's Signature</div>
            </div>
            <div className="signature-box">
              <div className="signature-line"></div>
              <div className="signature-label">Authorized Signature</div>
            </div>
          </div>

          <div style={{ textAlign: 'center', fontSize: '1rem', fontWeight: 'bold' }}>
            {employee["Epf No"]}
          </div>

          <div className="footer-text">
            Join: {employee["Date Joined"] || "N/A"}
          </div>
        </div>
      </div>

      <style jsx>{`
        .id-card-pair {
          display: flex;
          gap: 20px;
          margin-bottom: 40px;
          break-inside: avoid;
        }
        @media print {
          .id-card-pair {
            gap: 10mm;
            margin-bottom: 20mm;
          }
        }
      `}</style>
    </div>
  );
};

export default IDCard;
