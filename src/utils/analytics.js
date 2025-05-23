import CryptoJS from "crypto-js";
import { v4 as uuidv4 } from "uuid";
import {getUserAgentDetails} from "./getUserAgentDetails"
import { ANALYTICS_BASE_URL, UTF8_KEY } from "./apiUrls";
// const UTF8_KEY = "agXvPL5gxvuSWWjyb5G7ElnDMCo1DvDl";
const AES_KEY = CryptoJS.enc.Utf8.parse(UTF8_KEY);

const API_BASE_URL =ANALYTICS_BASE_URL


// Get or create app_session_id (persisted while app is open)
let appSessionId = sessionStorage.getItem("app_session_id");
if (!appSessionId) {
  appSessionId = uuidv4();
  sessionStorage.setItem("app_session_id", appSessionId);
}

export const getSessionId = () => appSessionId;


// Fixed IV
// const IV_HEX = "0123456789abcdef0123456789abcdef";
// const IV = CryptoJS.enc.Hex.parse(IV_HEX);

// Encrypt function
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


// Send analytics event
  export const sendAnalyticsEvent = async (type, data) => {
    let payload
      
 
    if (type === "v") {
      // Special format for batched video events
      payload = {
        events: data.events.map(event => ({
          app: "LGTV", 
          app_session_id: appSessionId,
          captured_at: new Date().toISOString(),
          user_agent: getUserAgentDetails(),
          ...event 
        }))
      };
    } else {
      // Default format for other events
      payload = {
        app_session_id: appSessionId,
        timestamp: new Date().toISOString(),
        user_agent: getUserAgentDetails(),
        type,
        ...data,
      };
    }
  

    const encrypted = encryptPayload(payload);

    try {
      const response = await fetch(`${API_BASE_URL}${type}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: encrypted }),
      });

      console.log("response", response);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }

      const json = await response.json().catch(() => ({}));
      console.log("Analytics response:", json);
    } catch (error) {
      console.error("Analytics send failed:", error);
    }
  };





  // const getUserAgentDetails = () => {
//   const ua = navigator.userAgent || "";
//   let deviceModel = "";
//   let osVersion = "";
// console.log("uaaa", ua)
//   const modelMatch = ua.match(/\(([^)]+)\)/);
//   if (modelMatch && modelMatch[1]) {
//     const parts = modelMatch[1].split(";").map(p => p.trim());
//     const androidPart = parts.find(p => p.toLowerCase().includes("android"));
//     const modelPart = parts.find(p =>
//       p.toLowerCase().includes("mstv") ||
//       p.toLowerCase().includes("tv") ||
//       /[A-Z]{2,}-[A-Z0-9]+/.test(p) // Looks like device model
//     );

//     if (androidPart) {
//       osVersion = androidPart.replace("Android ", "");
//     }
//     if (modelPart) {
//       deviceModel = modelPart;
//     }
//   }

//   const appVersion = process.env.REACT_APP_VERSION || "OFTV 3.0.3";

//   // Force the format: "{model} / {device_os} / {oftv_version}"
//   return `${deviceModel || ""} / ${osVersion || ""} / ${appVersion}`;
// };