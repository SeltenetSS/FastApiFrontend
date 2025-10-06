import React from "react";
import api from ".././services/api.js"; 
import "../styles/AdminReports.css";

const AdminReports = () => {
  const downloadReport = async () => {
    try {
      const response = await api.get("/api/reports/orders", {
        responseType: "blob", 
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "orders_report.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert("Failed to download report");
    }
  };

  return (
    <div className="admin-reports-container">
      <h1 className="admin-reports-title">Reports</h1>
      <button className="admin-reports-btn" onClick={downloadReport}>
        📥 Download Orders Report (Excel)
      </button>
    </div>
  );
};

export default AdminReports;
