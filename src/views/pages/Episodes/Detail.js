import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { getUserAgentDetails } from "../../../utils/getUserAgentDetails";
import { UTF8_KEY } from "../../../utils/apiUrls";
import CryptoJS from "crypto-js";
const Detail = ({ focusedVideo }) => {

const AES_KEY = CryptoJS.enc.Utf8.parse(UTF8_KEY);





  const analyticsPayload = {
    app: "LGTV",
    app_session_id: sessionStorage.getItem("app_session_id"),
    timestamp: new Date().toISOString(),
    user_agent: getUserAgentDetails(),
    captured_at: new Date().toISOString(),
    creator_unique_id: focusedVideo.creator?.unique_id,
    destination: `https://onlyfans.com/${focusedVideo?.creator?.of_handle}`,
    link_type: "QR",
    location: `/v/${focusedVideo.unique_id}`,
    page_type: "VIDEO",
    referer: "",
    screen_width: window.innerWidth,
    screen_height: window.innerHeight,
    // // // user_agent: getUserAgentDetails(),
    video_unique_id: focusedVideo.unique_id,
    additional_data: {},
  };


 const encryptPayload = (payload) => {
  const iv = CryptoJS.lib.WordArray.random(16); // 128-bit IV
  const plaintext = CryptoJS.enc.Utf8.parse(JSON.stringify(payload));

  const encrypted = CryptoJS.AES.encrypt(plaintext, AES_KEY, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  const combined = iv.concat(encrypted.ciphertext);
  return CryptoJS.enc.Base64.stringify(combined);
};



  useEffect(() => {
    const generateQr = async () => {
      const encryptedData = encryptPayload(analyticsPayload);
  
      if (focusedVideo?.creator?.of_handle && encryptedData) {
        const url = `https://beta.of.tv/of-bridge?data=${encodeURIComponent(encryptedData)}&redirect=https://onlyfans.com/${focusedVideo?.creator.of_handle}`;
  
        try {
          const canvas = document.getElementById('tv-qr-canvas');
          if (canvas) {
            // Set actual canvas dimensions (not CSS)
            canvas.width = 350;
            canvas.height = 350;
  
            await QRCode.toCanvas(canvas, url, {
              errorCorrectionLevel: "M",
              margin: 2,
              width: 350, // This tells QRCode to use this size
              color: {
                dark: "#000000",
                light: "#ffffff",
              },
            });
          }
        } catch (err) {
          console.error("Failed to generate QR:", err);
        }
      }
    };
    generateQr();
  }, [focusedVideo]);
  
  

  return (
    <div style={styles.overlay}>
      <div style={styles.popup}>
        <div style={styles.content}>
          <div style={styles.descriptionContainer}>
            <p style={styles.description}>{focusedVideo.description}</p>
          </div>
          <div style={styles.qrCodeContainer}>
          <canvas id="tv-qr-canvas" style={styles.qrCode}></canvas>

            <p
              style={styles.scanText}
            >{`https://onlyfans.com/${focusedVideo?.creator?.of_handle}`}</p>
          </div>
          {/* </div> */}
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  popup: {
    backgroundColor: "hsl(252deg 8.16% 30.71%)",
    // backgroundColor: 'rgba(31, 28, 28, 0.89)',
    // borderRadius: '12px',
    width: "80%",
    maxWidth: "50%", // Adjusted for better proportion
    maxHeight: "80vh",
    overflow: "auto",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
    position: "relative", // Needed for absolute positioning of close button
  },
  header: {
    padding: "20px",
    borderBottom: "1px solid #eee",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    position: "relative",
  },
  title: {
    margin: 0,
    fontSize: "1.5rem",
    color: "#333",
    paddingRight: "40px", // Space for close button
  },
  closeButton: {
    background: "none",
    border: "none",
    fontSize: "1.8rem",
    cursor: "pointer",
    color: "#888",
    position: "absolute",
    right: "20px",
    top: "20px",
    padding: "0",
    width: "30px",
    height: "30px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: "20px",
    display: "flex",
    gap: "30px",
    alignItems: "center",
  },
  descriptionContainer: {
    flex: 1,
    minWidth: 0, // Prevent flex item from overflowing
  },
  description: {
    fontSize: "1rem",
    lineHeight: "1.6",
    color: "#fff",
    margin: 0,
  },
  qrCodeContainer: {
    flexShrink: 0,

    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  qrCodePlaceholder: {
    backgroundColor: "#f5f5f5",
    padding: "15px",
    borderRadius: "8px",
    textAlign: "center",
  },
  qrCode: {
    width: "350px",
    height: "350px",
    backgroundColor: "#fff",
    border: "1px dashed #ccc",
    marginBottom: "10px",
  },
  

  scanText: {
    fontSize: "0.9rem",
    color: "#fff",
    margin: 0,
  },
};

export default Detail;
