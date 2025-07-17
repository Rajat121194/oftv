/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/images/oftv-logo-white.png";
import menuIcon from "../../assets/images/Menu_1_Deselected.png";
import creators from "../../assets/images/Menu_2_Deselected.png";
import search from "../../assets/images/Menu_0_Deselected.png";
import { colors } from "../../constants";
import { sendAnalyticsEvent } from "../../utils/analytics";
// import { useWebOs } from "../../context/WebOsContext";
import { useLocation } from "react-router-dom"; 

const SideDrawer = ({ isVisible, onClose, onMouseEnter, onMouseLeave }) => {
  const [focusedItemIndex, setFocusedItemIndex] = useState(1);
  const [hoveredItemIndex, setHoveredItemIndex] = useState(null);
  const navigate = useNavigate();
  // const webOSVersion= useWebOs();






  const items = [
    { name: "Search", icon: search },
    { name: "Home", icon: menuIcon },
    { name: "Creators", icon: creators },
  ];


  const routerLocation = useLocation();

  useEffect(() => {
    const pathToIndex = {
      "/search": 0,
      "/home": 1,
      "/": 1,
      "/creators": 2,
    };
  
    const index = pathToIndex[routerLocation.pathname];
    if (index !== undefined) {
      setFocusedItemIndex(index);
    }
  }, [routerLocation.pathname]);




// console.log("tv verison of webos ..", webOSVersion)
  // const handleNavigation = (selectedIndex) => {
  //   let  url =""
  //   switch (selectedIndex) {
  //     case 0:
  //       url ="/search"
  //      sendAnalyticsEvent("link_click", { url });
  //       navigate("/search");
  //       break;
  //     case 1:
  //       url ="/home"
  //       sendAnalyticsEvent("link_click", { url });
  //       navigate("/home");

  //       break;
  //     case 2:
  //       url ="/creators"
  //       sendAnalyticsEvent("link_click", { url });
  //       navigate("/creators");
  //       break;
  //     default:
  //       console.log("Invalid selection");
  //   }
  // };
  const handleNavigation = (selectedIndex) => {
    let url = "";
    let page_type = "";
  
    switch (selectedIndex) {
      case 0:
        url = "/search";
        page_type = "SEARCH";
        break;
      case 1:
        url = "/home";
        page_type = "HOME";
        break;
      case 2:
        url = "/creators";
        page_type = "CREATORS";
        break;
      default:
        console.log("Invalid selection");
        return;
    }
  
    sendAnalyticsEvent("page_views", {
      app: "LGTV",
      captured_at: new Date().toISOString(),
      location: url?.includes("home")?"/":url,
      page_type,
      referer: "",
      screen_height: window.innerHeight,
      screen_width: window.innerWidth,
      // user_agent:"//OFTV 3.0.3",
    });
  
    navigate(url);
  };
  
  const handleItemClick = (index) => {
  

    setFocusedItemIndex(index);
    handleNavigation(index);
  };

  useEffect(() => {
    const selectedItem = items[focusedItemIndex].name;
    window.offtvDataStore = window.offtvDataStore || {};
    window.offtvDataStore.currentPageName = selectedItem;
  }, [focusedItemIndex, items]);

  useEffect(() => {
    if (isVisible) {
      const handleKeyDown = (e) => {
        if (e.key === "ArrowUp") {
          setFocusedItemIndex((prevIndex) =>
            prevIndex > 0 ? prevIndex - 1 : items.length - 1
          );
        } else if (e.key === "ArrowDown") {
          setFocusedItemIndex((prevIndex) =>
            prevIndex < items.length - 1 ? prevIndex + 1 : 0
          );
        } else if (e.key === "Enter") {
          handleNavigation(focusedItemIndex);
          // onClose();
        } else if (e.key === "Escape" || e.key === "ArrowRight") {
          onClose();
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isVisible, focusedItemIndex, items, onClose]);

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={isVisible ? undefined : onClose} // Allow clicking on the partially visible drawer to open it
      style={{
        position: "fixed",
        top: "0",
        left: isVisible ? "0" : "-240px", // Partially show 60px when closed
        width: "300px",
        height: "100%",
        backgroundColor: colors.menu,
        opacity: 0.9,
        boxShadow: "2px 0 5px rgba(0,0,0,0.3)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transition: "left 0.3s ease-in-out",
        zIndex: 1000,
      }}
    >
      <div>
        <img
          src={logo}
          alt="Logo"
          style={{
            width: "80%",
            height: "90px",
            marginBottom: "260px",
            marginTop: "50px",
          }}
        />
      </div>
      {/* {webOSVersion && (
  <h2 style={{ color: "white", fontSize: "1.2rem", marginTop: "20px" }}>
    webOS Version: {webOSVersion}
  </h2>
)} */}
      <div
        style={{
          marginBottom: "290px",
          width: "100%",
          height: "100%",
        }}
      >
        {items.map((item, index) => (
          <div
            key={index}
            onClick={() => handleItemClick(index)}
            onMouseEnter={() => setHoveredItemIndex(index)}
            onMouseLeave={() => setHoveredItemIndex(null)}
            style={{
              padding: "10px 20px",
              cursor: "pointer",
              width: "80%",
              marginTop: "5px",
              textAlign: "center",
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              transition: "all 0.3s ease",
              borderRadius: "8px",
              border:
                hoveredItemIndex === index || focusedItemIndex === index
                  ? `2px solid ${colors.primary}`
                  : "none",
            }}
          >
            <img
              src={item.icon}
              alt={item.name}
              style={{
                width: "20px",
                height: "20px",
                filter:
                  hoveredItemIndex === index || focusedItemIndex === index
                    ? `brightness(0) saturate(100%) invert(43%) sepia(99%) saturate(2293%) hue-rotate(179deg) brightness(103%) contrast(98%)`
                    : "none",
              }}
            />
            <span
              style={{
                color:
                  hoveredItemIndex === index || focusedItemIndex === index
                    ? colors.primary
                    : "white",
                transition: "color 0.3s ease",
                marginTop: "11px",
                fontSize: "1.5rem",
              }}
            >
              {item.name}
            </span>
          </div>
        ))}
      </div>

      {/* Partial Drawer Icons for Closed State */}
      {!isVisible && (
        <div
          style={{
            position: "absolute",
            top: "-20px",
            left: "240px",
            height: "100%",
            width: "60px",
            backgroundColor: colors.menu,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            marginTop: "10px",
            // marginBottom: "20px",
            gap: "20px",
            cursor: "pointer",
            zIndex: 999,
          }}
          onClick={onClose}
        >
          {items.map((item, index) => (
            
            <div
            key={index}
              style={{
                border:
                  hoveredItemIndex === index || focusedItemIndex === index
                    ? `2px solid white`
                    : "none",
                padding: "5px",
                borderRadius: "10px",
              }}
            >
              <img
               
                src={item.icon}
                alt={item.name}
                style={{
                  width: "30px",
                  height: "30px",
                  filter:
                    hoveredItemIndex === index
                      ? `brightness(0) saturate(100%) invert(43%) sepia(99%) saturate(2293%) hue-rotate(179deg) brightness(103%) contrast(98%)`
                      : "none",
                  cursor: "pointer",
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SideDrawer;
