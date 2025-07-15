
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import SideDrawer from "../views/components/SideDrawer";
import { useNavigate } from "react-router-dom";
import { useDrawer } from "../context/DrawerContext";
import { sendAnalyticsEvent } from "../utils/analytics";
// import { getWebOSVersion } from "../utils/detectVersion";

const DrawerLayout = () => {
  const navigate = useNavigate();
  const { isDrawerVisible, setIsDrawerVisible } = useDrawer();
  // const [webOSVersion, setWebOSVersion] = useState(null);

  const routesWithDrawer = ["/home", "/creators", "/search"];

  useEffect(() => {
    const currentPath = window.location.pathname;
    if (routesWithDrawer.includes(currentPath)) {
      setIsDrawerVisible(true);
    } else {
      setIsDrawerVisible(false);
    }
  }, [setIsDrawerVisible]);

  // const detectWebOSVersion = () => {
  //   const fallbackToDeviceInfo = () => {
  //     if (typeof webOSSystem !== "undefined" && webOSSystem.deviceInfo) {
  //       try {
  //         const info = JSON.parse(webOSSystem.deviceInfo);
  //         console.warn("⚠️ Fallback: using webOSSystem.deviceInfo:", info);
  //         const version = parseFloat(info.platformVersionMajor || info.platformVersion?.split(".")[0]);
  //         setWebOSVersion(version);
  //         console.log("version", version)
  //         if (version <5) {
  //           alert("⚠️ This TV runs webOS version below 5. Some features may not work properly.");
  //         }
  //       } catch (e) {
  //         console.error("❌ Failed to parse webOSSystem.deviceInfo", e);
  //         setWebOSVersion("Unknown");
  //       }
  //     } else {
  //       console.error("❌ No webOS info available");
  //       setWebOSVersion("Unavailable");
  //     }
  //   };
  
  //   // Main method using Luna API
  //   if (typeof webOS !== "undefined" && webOS.service?.request) {
  //     webOS.service.request("luna://com.webos.service.tv.systemproperty", {
  //       method: "getSystemInfo",
  //       parameters: { keys: ["sdkVersion"] },
  //       onComplete: (res) => {
  //         if (res.returnValue && res.sdkVersion) {
  //           const major = parseInt(res.sdkVersion.split(".")[0], 10);
  //           setWebOSVersion(major);
  
  //           if (major < 5) {
  //             alert("⚠️ This TV runs webOS version below 5. Some features may not work properly.");
  //           }
  //         } else {
  //           fallbackToDeviceInfo();
  //         }
  //       },
  //     });
  //   } else {
  //     fallbackToDeviceInfo();
  //   }
  // };
  
  // useEffect(() => {
  //   // Delay slightly to ensure webOS is available
  //   const timer = setTimeout(async() => {
  //     const version = await getWebOSVersion();
  //     setWebOSVersion(version);
  //   }, 500);
  
  //   return () => clearTimeout(timer);
  // }, []);



  const handleMouseEnter = () => setIsDrawerVisible(true);
  const handleMouseLeave = () => setIsDrawerVisible(false);

  return (
    <>
      <SideDrawer
        isVisible={isDrawerVisible}
        // webOSVersion={webOSVersion}
        onClose={() => {
          const currentPage = window.offtvDataStore?.currentPageName;
          if (currentPage) {
            sendAnalyticsEvent("page_views", {
              app: "LGTV",
              captured_at: new Date().toISOString(),
              location: currentPage?.includes("Home") ? "/" : `/${currentPage.toLowerCase()}`,
              page_type: currentPage.toUpperCase(),
              referer: "",
              screen_height: window.innerHeight,
              screen_width: window.innerWidth,
            });
            navigate(`/${currentPage.toLowerCase()}`);
          }

          setIsDrawerVisible(false);
        }}
        items={["Item 1", "Item 2", "Item 3"]}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      />

      <Outlet />
    </>
  );
};

export default DrawerLayout;


// /* global webOS */

// /* eslint-disable react-hooks/exhaustive-deps */
// import React, { useEffect, useState } from "react";
// import { Outlet } from "react-router-dom";
// import SideDrawer from "../views/components/SideDrawer";
// import { useNavigate } from "react-router-dom";
// import { useDrawer } from "../context/DrawerContext";
// import { sendAnalyticsEvent } from "../utils/analytics";
// const DrawerLayout = () => {
//   const navigate = useNavigate();
//   const { isDrawerVisible, setIsDrawerVisible } = useDrawer();

//   const routesWithDrawer = ["/home", "/creators", "/search"];
//   const [webOSVersion, setWebOSVersion] =useState(null);

//   useEffect(() => {
//     const currentPath = window.location.pathname;
//     if (routesWithDrawer.includes(currentPath)) {
//       setIsDrawerVisible(true);
//     } else {
//       setIsDrawerVisible(false);
//     }
//   }, [setIsDrawerVisible]);
//   const handleMouseEnter = () => {
//     setIsDrawerVisible(true);
//   };

//   const handleMouseLeave = () => {
//     setIsDrawerVisible(false);
//   };
//   const getWebOSVersion = (retries = 5) => {
//     if (typeof webOS !== "undefined" && webOS.service?.request) {
//       console.log("✅ webOS is available");
  
//       webOS.service.request("luna://com.webos.service.tv.systemproperty", {
//         method: "getSystemInfo",
//         parameters: {
//           keys: ["modelName", "firmwareVersion", "UHD", "sdkVersion"]
//         },
//         onComplete: function (inResponse) {
//           if (inResponse.returnValue) {
//             console.log("✅ Device Info:", JSON.stringify(inResponse));
//             setWebOSVersion(inResponse.sdkVersion || "Unknown");
//             window.deviceInfo = inResponse;
//           } else {
//             console.error("❌ Failed to get TV device information");
//             setWebOSVersion("Unavailable");
//           }
//         },
//       });
//     } else {
//       if (retries > 0) {
//         console.warn("🔁 webOS not ready yet, retrying...");
//         setTimeout(() => getWebOSVersion(retries - 1), 1000);
//       } else {
//         console.error("❌ webOS object not available after retries");
//         setWebOSVersion("Not running on LG webOS TV");
//       }
//     }
//   };
  
//   useEffect(() => {
//     getWebOSVersion();
//   }, []);
  




//   return (
//     <>
//       {/* Always render the SideDrawer for these routes */}
//       <SideDrawer
//         isVisible={isDrawerVisible}
//         onClose={() => {
//           const currentPage = window.offtvDataStore.currentPageName;
//           if (currentPage) {
            

//              sendAnalyticsEvent("page_views", {
//                   app: "LGTV",
//                   captured_at: new Date().toISOString(),
//                   location: currentPage?.includes("Home")?"/":`/${currentPage.toLowerCase()}`,
//                   page_type:currentPage.toUpperCase(),
//                   referer: "",
//                   screen_height: window.innerHeight,
//                   screen_width: window.innerWidth,
//                   // user_agent:"//OFTV 3.0.3",
//                 });
//             navigate(`/${currentPage.toLowerCase()}`);


//           }

//           setIsDrawerVisible(false);
//         }}
//         items={["Item 1", "Item 2", "Item 3"]}
//         onMouseEnter={handleMouseEnter}
//         onMouseLeave={handleMouseLeave}
//         webOSVersion={webOSVersion}
//       />

//       <Outlet />
//     </>
//   );
// };

// export default DrawerLayout;
