import React, { createContext, useContext, useEffect, useState } from "react";
import { getWebOSVersion } from "../utils/detectVersion";
const WebOsContext = createContext();

export const WebOsProvider = ({ children }) => {
  const [webOSVersion, setWebOSVersion] = useState(null);

  useEffect(() => {
    let attempts = 0;
    let isMounted = true;

    const tryDetectVersion = async () => {
      const version = await getWebOSVersion();
      if (isMounted) {
        if (version || attempts >= 3) {
          setWebOSVersion(version);
        } else {
          attempts++;
          setTimeout(tryDetectVersion, 500);
        }
      }
    };

    const timer = setTimeout(tryDetectVersion, 500);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);
  return (
    <WebOsContext.Provider value={webOSVersion}>
      {children}
    </WebOsContext.Provider>
  );
};

export const useWebOs = () => useContext(WebOsContext);
