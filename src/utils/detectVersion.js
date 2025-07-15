/* global webOS, webOSSystem */
export const getWebOSVersion = () => {
    return new Promise((resolve) => {
      const fallbackToDeviceInfo = () => {
        if (typeof webOSSystem !== "undefined" && webOSSystem.deviceInfo) {
          try {
            const info = JSON.parse(webOSSystem.deviceInfo);
            const versionString =
              info.platformVersion ||
              `${info.platformVersionMajor}.${info.platformVersionMinor}`;
            const version = parseFloat(versionString);
            console.warn("⚠️ Using fallback deviceInfo version:", version);
            resolve(version); // 👈 passed to context
          } catch (e) {
            console.error("❌ Failed to parse deviceInfo", e);
            resolve(null);
          }
        } else {
          console.error("❌ No webOSSystem.deviceInfo available");
          resolve(null);
        }
      };
  
      // Luna service call
      if (typeof webOS !== "undefined" && webOS.service?.request) {
        webOS.service.request("luna://com.webos.service.tv.systemproperty", {
          method: "getSystemInfo",
          parameters: { keys: ["sdkVersion"] },
          onComplete: (res) => {
            if (res.returnValue && res.sdkVersion) {
              const version = parseFloat(res.sdkVersion);
              console.log("✅ webOS version from Luna API:", version);
              resolve(version); // 👈 also passed to context
            } else {
              fallbackToDeviceInfo(); // 👈 uses your fallback
            }
          },
        });
      } else {
        fallbackToDeviceInfo();
      }
    });
  };
  