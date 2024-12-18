import React from "react";
import { IoIosPower } from "react-icons/io";
import { FaHome } from "react-icons/fa";

import { colors } from "../../constants";

const MenuItem = ({ icon, text, isFocused, onClick, onMouseOver }) => (
  <div
    className="btn"
    style={{
      border: isFocused ? "1px solid #fff" : 0,
      borderRadius: 5,
      padding: 10,
    }}
    onMouseOver={onMouseOver}
  >
    <div
      className="btn-exitConfirm"
      style={{
        border: `1px solid ${colors.border}`,
        padding: "10px",
        borderRadius: 15,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "10px",
        fontSize: "1.5vw",
        width: "25vw",
      }}
      onClick={onClick}
    >
      {icon}
      {text}
    </div>
  </div>
);

const ExitConfirm = ({ focusedIndex, setFocusedIndex, onClose }) => {
  const menuItemClick = (index) => {
    if (index === 0) {
      window.close();
    } else {
      onClose();
    }
  };

  return (
    <div
      style={{
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 30,
        backgroundColor: "#000",
        zIndex: 1000,
        position: "absolute",
      }}
    >
      <div style={{ fontSize: 35 }}>
        <p>هل أنت متأكد أنك تريد الخروج من التطبيق؟</p>
      </div>

      {/* Exit */}
      <MenuItem
        icon={<IoIosPower />}
        text="Yes"
        isFocused={focusedIndex === 0}
        onClick={() => menuItemClick(0)}
        onMouseOver={() => setFocusedIndex(0)}
      />

      {/* Back to the App */}
      <MenuItem
        icon={<FaHome />}
        text="No"
        isFocused={focusedIndex === 1}
        onClick={() => menuItemClick(1)}
        onMouseOver={() => setFocusedIndex(1)}
      />
    </div>
  );
};

export default ExitConfirm;
