/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import SideDrawer from "../views/components/SideDrawer";
import { useNavigate } from "react-router-dom";
import { useDrawer } from "../context/DrawerContext";
import { sendAnalyticsEvent } from "../utils/analytics";
const DrawerLayout = () => {
  const navigate = useNavigate();
  const { isDrawerVisible, setIsDrawerVisible } = useDrawer();

  const routesWithDrawer = ["/home", "/creators", "/search"];

  useEffect(() => {
    const currentPath = window.location.pathname;
    if (routesWithDrawer.includes(currentPath)) {
      setIsDrawerVisible(true);
    } else {
      setIsDrawerVisible(false);
    }
  }, [setIsDrawerVisible]);
  const handleMouseEnter = () => {
    setIsDrawerVisible(true);
  };

  const handleMouseLeave = () => {
    setIsDrawerVisible(false);
  };

  return (
    <>
      {/* Always render the SideDrawer for these routes */}
      <SideDrawer
        isVisible={isDrawerVisible}
        onClose={() => {
          const currentPage = window.offtvDataStore.currentPageName;
          if (currentPage) {
            

             sendAnalyticsEvent("page_views", {
                  app: "LGTV",
                  captured_at: new Date().toISOString(),
                  location: currentPage?.includes("Home")?"/":`/${currentPage.toLowerCase()}`,
                  page_type:currentPage.toUpperCase(),
                  referer: "",
                  screen_height: window.innerHeight,
                  screen_width: window.innerWidth,
                  // user_agent:"//OFTV 3.0.3",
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
