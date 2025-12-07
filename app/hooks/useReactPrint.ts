"use client";

import { useCallback } from "react";
import { Booking } from "../lib/api";
import { formatDateKhmer, formatCurrency, formatInvoiceNumber } from "../util/invoiceUtils";

export const useReactPrint = () => {
  const printInvoice = useCallback((booking: Booking) => {
    if (typeof window === 'undefined') return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    // Parse address if it exists
    const address = booking.address || booking.client_address || booking.client?.address || "";
    
    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>វិក្កយបត្រ - Invoice ${booking.booking_id}</title>
          <style>
            @page {
              size: A4;
              margin: 15mm;
            }
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: 'Khmer OS', 'Khmer OS Battambang', 'Arial Unicode MS', Arial, sans-serif;
              font-size: 14px;
              line-height: 1.6;
              color: #000;
              background: #fff;
              padding: 20px;
            }
            
            .invoice-container {
              max-width: 210mm;
              margin: 0 auto;
              background: #fff;
            }
            
            /* Header Section */
            .header {
              text-align: center;
              margin-bottom: 25px;
              position: relative;
            }
            
            .header-title {
              font-size: 32px;
              font-weight: bold;
              color: #0066cc;
              margin-bottom: 8px;
              letter-spacing: 1px;
            }
            
            .header-tagline {
              font-size: 14px;
              color: #0066cc;
              margin-bottom: 5px;
            }
            
            .header-subtitle {
              font-size: 13px;
              color: #0066cc;
              margin-bottom: 15px;
            }
            
            .header-top {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 15px;
              position: relative;
            }
            
            .invoice-number {
              color: #cc0000;
              font-weight: bold;
              font-size: 16px;
            }
            
            .invoice-title {
              text-align: center;
              flex: 1;
            }
            
            .invoice-title-main {
              font-size: 20px;
              font-weight: bold;
              color: #0066cc;
              margin-bottom: 3px;
            }
            
            .invoice-title-en {
              font-size: 14px;
              color: #0066cc;
              font-weight: normal;
            }
            
            .contact-info {
              text-align: right;
              color: #cc0000;
              font-size: 13px;
              line-height: 1.8;
            }
            
            .contact-info div {
              margin-bottom: 2px;
            }
            
            .business-address {
              text-align: left;
              color: #0066cc;
              font-size: 13px;
              margin-top: 10px;
              padding-left: 0;
            }
            
            /* Main Content */
            .content-section {
              margin-top: 25px;
            }
            
            .field-group {
              margin-bottom: 15px;
            }
            
            .field-label {
              color: #0066cc;
              font-weight: bold;
              display: inline-block;
              min-width: 140px;
              margin-bottom: 5px;
            }
            
            .field-value {
              color: #000;
              display: inline-block;
              min-width: 200px;
              border-bottom: 1px dotted #666;
              padding-bottom: 2px;
              margin-left: 10px;
            }
            
            .address-fields {
              margin-top: 10px;
              margin-left: 150px;
            }
            
            .address-field {
              margin-bottom: 8px;
            }
            
            .address-label {
              color: #0066cc;
              font-weight: bold;
              display: inline-block;
              min-width: 100px;
            }
            
            .address-value {
              color: #000;
              display: inline-block;
              min-width: 150px;
              border-bottom: 1px dotted #666;
              padding-bottom: 2px;
              margin-left: 5px;
            }
            
            /* Payment Summary */
            .payment-summary {
              margin-top: 30px;
              position: relative;
            }
            
            .payment-item {
              margin-bottom: 12px;
              display: flex;
              align-items: center;
            }
            
            .payment-label {
              color: #0066cc;
              font-weight: bold;
              min-width: 140px;
              font-size: 15px;
            }
            
            .payment-value {
              color: #000;
              font-size: 16px;
              font-weight: bold;
              border-bottom: 2px solid #000;
              padding-bottom: 3px;
              min-width: 200px;
              margin-left: 10px;
            }
            
            /* Signature Section */
            .signature-section {
              margin-top: 50px;
              display: flex;
              justify-content: space-between;
              padding-top: 20px;
            }
            
            .signature-box {
              flex: 1;
              text-align: center;
            }
            
            .signature-line {
              border-top: 1px solid #000;
              width: 200px;
              margin: 0 auto 5px;
              height: 50px;
            }
            
            .signature-label {
              color: #0066cc;
              font-weight: bold;
              font-size: 13px;
              margin-top: 5px;
            }
            
            .signature-company {
              color: #0066cc;
              font-size: 12px;
              margin-top: 5px;
            }
            
            .signature-date {
              color: #000;
              font-size: 12px;
              margin-top: 5px;
            }
            
            @media print {
              body {
                padding: 0;
              }
              
              .invoice-container {
                max-width: 100%;
              }
              
              @page {
                margin: 10mm;
              }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <!-- Header -->
            <div class="header">
              <div class="header-top">
                <div class="invoice-number">${formatInvoiceNumber(booking.booking_id)}</div>
                <div class="invoice-title">
                  <div class="invoice-title-main">វិក្កយបត្រ</div>
                  <div class="invoice-title-en">INVOICE</div>
                </div>
                <div class="contact-info">
                  <div>Tel: 016 20 9000</div>
                  <div>090 780 277</div>
                  <div>089 780 277</div>
                  <div>088 4 777 397</div>
                </div>
              </div>
              
              <div class="header-title">តន្ត្រីសំនៀងតារា</div>
              <div class="header-tagline">មានទទួលរៀបចំប្រគុំតន្ត្រីសម័យ</div>
              <div class="header-subtitle">ក្នុងពិធីមង្គលការ ជប់លៀង និងកម្មវិធីផ្សេងៗ</div>
              <div class="business-address">ភូមិចំការគ ឃុំចក ស្រុកអូររាំងឪ ខេត្តត្បូងឃ្មុំ</div>
            </div>
            
            <!-- Main Content -->
            <div class="content-section">
              <div class="field-group">
                <span class="field-label">ឈ្មោះអ្នកជួល:</span>
                <span class="field-value">${booking.client?.name || "-"}</span>
              </div>
              
              <div class="field-group">
                <span class="field-label">លេខទូរស័ព្ទ:</span>
                <span class="field-value">${booking.client?.phone || "-"}</span>
              </div>
              
              <div class="field-group">
                <span class="field-label">កម្មវិធីនៅថ្ងៃ:</span>
                <span class="field-value">${formatDateKhmer(booking.event_date || "")}</span>
              </div>
              
              <div class="field-group">
                <span class="field-label">ទីតាំងកម្មវិធី:</span>
                <div class="address-fields">
                  <div class="address-field">
                    <span class="address-label">ផ្ទះ:</span>
                    <span class="address-value">${address || "-"}</span>
                  </div>
                  <div class="address-field">
                    <span class="address-label">ផ្លូវ:</span>
                    <span class="address-value">-</span>
                  </div>
                  <div class="address-field">
                    <span class="address-label">ភូមិ/ក្រុម:</span>
                    <span class="address-value">-</span>
                  </div>
                  <div class="address-field">
                    <span class="address-label">ឃុំ/សង្កាត់:</span>
                    <span class="address-value">-</span>
                  </div>
                  <div class="address-field">
                    <span class="address-label">ក្រុង/ស្រុក/ខណ្ឌ:</span>
                    <span class="address-value">-</span>
                  </div>
                  <div class="address-field">
                    <span class="address-label">រាជធានី/ខេត្ត:</span>
                    <span class="address-value">-</span>
                  </div>
                </div>
              </div>
              
              <div class="field-group">
                <span class="field-label">ផ្សេងៗ:</span>
                <span class="field-value">${booking.event_type || "-"}</span>
              </div>
            </div>
            
            <!-- Payment Summary -->
            <div class="payment-summary">
              <div class="payment-item">
                <span class="payment-label">តម្លៃសរុប:</span>
                <span class="payment-value">${formatCurrency(booking.total_amount)}</span>
              </div>
              <div class="payment-item">
                <span class="payment-label">កក់មុន:</span>
                <span class="payment-value">${formatCurrency(booking.deposit_amount)}</span>
              </div>
              <div class="payment-item">
                <span class="payment-label">នៅខ្វះ:</span>
                <span class="payment-value">${formatCurrency(booking.balance_due)}</span>
              </div>
            </div>
            
            <!-- Signature Section -->
            <div class="signature-section">
              <div class="signature-box">
                <div class="signature-line"></div>
                <div class="signature-label">ហត្ថលេខាអតិថិជន</div>
              </div>
              <div class="signature-box">
                <div class="signature-line"></div>
                <div class="signature-label">ហត្ថលេខាអ្នកទទួល</div>
                <div class="signature-company">តន្ត្រីសំនៀងតារា</div>
                <div class="signature-date">${new Date().toLocaleDateString('en-GB').replace(/\//g, '.')}</div>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }, []);

  return { printInvoice };
};

