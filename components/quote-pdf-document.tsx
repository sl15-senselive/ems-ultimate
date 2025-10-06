// src/components/quote-pdf-document.tsx

import React from "react"

interface QuotePDFDocumentProps {
  quoteData: {
    platformCost: number
    hardwareCost: number
    simCost: number
    installationCost: number
    scadaSldCost: number
    mailAlertCost: number
    dataLoggingCost: number
    reportsCost: number
    supportCost: number
    trainingCost: number
    amcCost: number
    erpCost: number
    subtotal: number
    discountAmount: number
    gstAmount: number
    total: number
  }
  meterCount: number
  gateways: number
  sims: number
  discount: number
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

export const QuotePDFDocument: React.FC<QuotePDFDocumentProps> = ({
  quoteData,
  meterCount,
  gateways,
  sims,
  discount,
}) => {
  const {
    platformCost,
    hardwareCost,
    simCost,
    installationCost,
    scadaSldCost,
    mailAlertCost,
    dataLoggingCost,
    reportsCost,
    supportCost,
    trainingCost,
    amcCost,
    erpCost,
    subtotal,
    discountAmount,
    gstAmount,
    total,
  } = quoteData

  const oneTimeCosts = installationCost + trainingCost + erpCost

  return (
    <div 
      id="quote-pdf-content" 
      style={{ 
        width: "794px",
        padding: "40px",
        backgroundColor: "#ffffff",
        color: "#000000",
        fontFamily: "Arial, sans-serif"
      }}
    >
      {/* Header */}
      <div 
        style={{ 
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "3px solid #000000",
          paddingBottom: "16px"
        }}
      >
        <div>
          <h1 style={{ fontSize: "36px", fontWeight: "bold", color: "#000000", margin: 0 }}>
            SenseLive EMS
          </h1>
          <p style={{ color: "#000000", margin: "4px 0 0 0" }}>Professional Quote Estimate</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontWeight: "600", margin: 0, color: "#000000" }}>
            Quote Date: {new Date().toLocaleDateString("en-IN")}
          </p>
          <p style={{ fontSize: "14px", color: "#000000", margin: "4px 0 0 0" }}>Valid for 30 days</p>
        </div>
      </div>

      {/* Configuration Summary */}
      <div style={{ marginTop: "32px" }}>
        <h2 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "8px", color: "#000000" }}>
          Configuration Summary
        </h2>
        <div 
          style={{ 
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "16px",
            textAlign: "center",
            backgroundColor: "#f5f5f5",
            padding: "16px",
            border: "1px solid #cccccc"
          }}
        >
          <div>
            <p style={{ fontSize: "24px", fontWeight: "bold", margin: 0, color: "#000000" }}>{meterCount}</p>
            <p style={{ fontSize: "14px", color: "#000000", margin: "4px 0 0 0" }}>Energy Meters</p>
          </div>
          <div>
            <p style={{ fontSize: "24px", fontWeight: "bold", margin: 0, color: "#000000" }}>{gateways}</p>
            <p style={{ fontSize: "14px", color: "#000000", margin: "4px 0 0 0" }}>7400D Gateways</p>
          </div>
          <div>
            <p style={{ fontSize: "24px", fontWeight: "bold", margin: 0, color: "#000000" }}>{sims}</p>
            <p style={{ fontSize: "14px", color: "#000000", margin: "4px 0 0 0" }}>M2M SIM Cards</p>
          </div>
        </div>
      </div>

      {/* Cost Breakdown */}
      <div style={{ marginTop: "32px" }}>
        <h2 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "16px", color: "#000000" }}>
          Cost Breakdown
        </h2>
        <div 
          style={{ 
            border: "1px solid #000000",
            padding: "16px"
          }}
        >
          {platformCost > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>Platform Subscription (Annual)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(platformCost)}</span>
            </div>
          )}
          {hardwareCost > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>Hardware (Gateways)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(hardwareCost)}</span>
            </div>
          )}
          {simCost > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>SIM Data Plan (Annual)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(simCost)}</span>
            </div>
          )}
          {scadaSldCost > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>Live SCADA & SLD (Annual)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(scadaSldCost)}</span>
            </div>
          )}
          {mailAlertCost > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>Alert System (Annual)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(mailAlertCost)}</span>
            </div>
          )}
          {dataLoggingCost > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>Premium Data Logging (Annual)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(dataLoggingCost)}</span>
            </div>
          )}
          {reportsCost > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>Scheduled Reports (Annual)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(reportsCost)}</span>
            </div>
          )}
          {supportCost > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>Priority Support (Annual)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(supportCost)}</span>
            </div>
          )}
          {amcCost > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>Gateway AMC (Annual)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(amcCost)}</span>
            </div>
          )}
          {oneTimeCosts > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", color: "#000000" }}>
              <span>One-Time Setup Costs (Installation, Training, etc.)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(oneTimeCosts)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Totals Section */}
      <div style={{ marginTop: "32px", display: "flex", justifyContent: "flex-end" }}>
        <div style={{ width: "100%", maxWidth: "384px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
            <span>Subtotal</span>
            <span style={{ fontWeight: "500" }}>{formatCurrency(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>Discount ({discount}%)</span>
              <span style={{ fontWeight: "500" }}>-{formatCurrency(discountAmount)}</span>
            </div>
          )}
          {gstAmount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", color: "#000000" }}>
              <span>GST (18%)</span>
              <span style={{ fontWeight: "500" }}>{formatCurrency(gstAmount)}</span>
            </div>
          )}
          <div style={{ borderTop: "2px solid #000000", margin: "12px 0" }}></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "24px", fontWeight: "bold", color: "#000000" }}>
            <span>Grand Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div 
        style={{ 
          marginTop: "48px",
          textAlign: "center",
          fontSize: "12px",
          color: "#000000",
          borderTop: "1px solid #000000",
          paddingTop: "16px"
        }}
      >
        <p style={{ margin: "0 0 4px 0" }}>Thank you for considering SenseLive EMS for your energy management needs.</p>
        <p style={{ margin: 0 }}>All prices are in Indian Rupees (INR). This is a computer-generated quote and does not require a signature.</p>
      </div>
    </div>
  )
}