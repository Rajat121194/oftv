import {React,useEffect} from "react";
import { Routes, Route,useLocation } from "react-router-dom";
import VideoPlayer from "../views/pages/VideoPlayer";
import Oftv from "../views/pages/Oftv";
import Creators from "../views/pages/Creators";
import Episodes from "../views/pages/Episodes";
import Search from "../views/pages/Search";
import SplashScreen from "../views/pages/splash";
import DrawerLayout from "../layout/index"; // Import the new layout
import { sendAnalyticsEvent } from "../utils/analytics";

const AppRoutes = () => {
  const location = useLocation();
  useEffect(() => {
    sendAnalyticsEvent("page_views", {
      page: location.pathname,
    });
  }, [location.pathname]);
  
  return (
    <Routes>
      {/* Routes wrapped with SideDrawer */}
      <Route element={<DrawerLayout />}>
        <Route path="/home" element={<Oftv />} />
        <Route path="/creators" element={<Creators />} />
        <Route path="/search" element={<Search />} />
      </Route>

      {/* Routes without SideDrawer */}
      <Route path="/video-player" element={<VideoPlayer />} />
      <Route path="/episodes" element={<Episodes />} />
      <Route path="/" element={<SplashScreen />} />
    </Routes>
  );
};

export default AppRoutes;

// ....................

// import React, { useEffect } from "react";
// import { Routes, Route, useNavigate } from "react-router-dom";
// import VideoPlayer from "../views/pages/VideoPlayer";
// import Oftv from "../views/pages/Oftv";
// import Creators from "../views/pages/Creators";
// import Episodes from "../views/pages/Episodes";
// import Search from "../views/pages/Search";
// import SplashScreen from "../views/pages/splash";
// import SideDrawer from "../views/components/SideDrawer";
// import { useDrawer } from "../context/DrawerContext";

// const AppRoutes = () => {
//   const navigate = useNavigate();
//   const { isDrawerVisible, setIsDrawerVisible } = useDrawer();

//   const routesWithDrawer = ["/home", "/creators", "/search"];
//   const episodePath = window.location.pathname;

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
//   return (
//     <>
//       <SideDrawer
//         isVisible={isDrawerVisible}
//         onClose={() => {
//           const currentPage = window.offtvDataStore.currentPageName;
//           if (currentPage) {
//             navigate(`/${currentPage.toLowerCase()}`);
//           }

//           setIsDrawerVisible(false);
//         }}
//         items={["Item 1", "Item 2", "Item 3"]}
//         onMouseEnter={handleMouseEnter}
//         onMouseLeave={handleMouseLeave}
//       />

//       <Routes>
//         <Route path="/video-player" element={<VideoPlayer />} />
//         <Route path="/home" element={<Oftv />} />
//         <Route path="/creators" element={<Creators />} />
//         <Route path="/episodes" element={<Episodes />} />{" "}
//         <Route path="/search" element={<Search />} />
//         <Route path="/" element={<SplashScreen />} />
//       </Routes>
//     </>
//   );
// };

// export default AppRoutes;

// .....................................
// import React from "react";
// import { MemoryRouter, Routes, Route } from "react-router-dom";

// import VideoPlayer from "../views/pages/VideoPlayer";

// import Oftv from "../views/pages/Oftv";
// import Creators from "../views/pages/Creators";
// import Episodes from "../views/pages/Episodes";
// import Search from "../views/pages/Search";
// import SplashScreen from "../views/pages/splash";

// function Routing() {
//   return (
//     <MemoryRouter>
//       <Routes>
//         <Route path="/video-player" element={<VideoPlayer />} />
//         <Route path="/home" element={<Oftv />} />
//         <Route path="/creators" element={<Creators />} />
//         <Route path="/episodes" element={<Episodes />} />
//         <Route path="/search" element={<Search />} />
//         <Route path="/" element={<SplashScreen />} />
//       </Routes>
//     </MemoryRouter>
//   );
// }

// export default Routing;
