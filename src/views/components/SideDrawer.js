import { FaHome, FaUser, FaSearch } from "react-icons/fa";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/images/oftv-logo-white.png";

const SideDrawer = ({ isVisible, onClose, onMouseEnter, onMouseLeave }) => {
  const [focusedItemIndex, setFocusedItemIndex] = useState(0);
  const [hoveredItemIndex, setHoveredItemIndex] = useState(null);
  const navigate = useNavigate();

  const items = [
    { name: "Home", icon: <FaHome /> },
    { name: "Creators", icon: <FaUser /> },
    { name: "Search", icon: <FaSearch /> },
  ];

  const handleNavigation = (selectedIndex) => {
    switch (selectedIndex) {
      case 0:
        navigate("/");
        break;
      case 1:
        navigate("/creators");
        break;
      case 2:
        navigate("/search");
        break;
      default:
        console.log("Invalid selection");
    }
  };

  const handleItemClick = (index) => {
    setFocusedItemIndex(index);
    handleNavigation(index);
  };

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
        } else if (e.key === "Escape") {
          onClose();
        } else if (e.key === "ArrowRight") {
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
      style={{
        position: "fixed",
        top: "0",
        left: isVisible ? "0" : "-280px",
        width: "300px",
        height: "100%",
        backgroundColor: "black",
        boxShadow: "2px 0 5px rgba(0,0,0,0.3)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transition: "left 0.3s ease-in-out",
        zIndex: 1000,
      }}
    >
      {/* Logo for branding */}
      <div style={{ padding: "20px" }}>
        <img
          src={logo}
          alt="Logo"
          style={{
            width: "80%",
            height: "auto",
            marginTop: "50%",
          }}
        />
      </div>

      {/* Navigation items */}
      {items.map((item, index) => (
        <div
          key={index}
          onClick={() => handleItemClick(index)}
          onMouseEnter={() => setHoveredItemIndex(index)}
          onMouseLeave={() => setHoveredItemIndex(null)}
          style={{
            padding: "10px 20px",
            backgroundColor:
              hoveredItemIndex === index
                ? "darkgrey"
                : focusedItemIndex === index
                ? "grey"
                : "rgba(0, 0, 0, 0.1)",
            cursor: "pointer",
            width: "60%",
            textAlign: "center",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            transition: "background-color 0.3s ease",
          }}
        >
          <span style={{ fontSize: "20px" }}>{item.icon}</span>{" "}
          {/* Render icon here */}
          <span>{item.name}</span>
        </div>
      ))}

      {!isVisible && (
        <div
          style={{
            position: "absolute",
            top: "0",
            left: "280px",
            height: "100%",
            width: "50px",
            backgroundColor: "rgba(29, 26, 26, 0.3)",
            cursor: "pointer",
            zIndex: 999,
          }}
          onClick={onClose}
        >
          {/* Icons for the visible part */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              gap: "20px",
            }}
          >
            {items.map((item, index) => (
              <div
                key={index}
                style={{
                  color: "white",
                  cursor: "pointer",
                  fontSize: "20px",
                }}
                onClick={() => handleItemClick(index)}
              >
                <span style={{ fontSize: "20px" }}>{item.icon}</span>{" "}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SideDrawer;
