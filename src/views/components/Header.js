import React from "react";
import { FaArrowRightLong } from "react-icons/fa6";
import "./Menu.css";
import { colors } from "../../constants";
import { useNavigate } from "react-router-dom";

function Header({ isFocused, heading }) {
  const navigate = useNavigate();

  return (
    <div style={{ marginBottom: 50 }}>
      <div
        className="actionbtn"
        style={{
          position: "absolute",
          right: 10,
          top: 10,
          width: 50,
          height: 50,
          zIndex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          borderRadius: 12,
        }}
        onClick={() => navigate(-1)}
      >
        <FaArrowRightLong
          style={{
            border: isFocused ? `1px solid ${colors.primary}` : "none",
            backgroundColor: isFocused ? colors.primary : "transparent",
            borderRadius: 8,
            cursor: "pointer",
            padding: "10px",
            outline: "none", // Remove outline on focus
          }}
          size={25}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 20,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: 30,
        }}
      >
        {heading}
      </div>
    </div>
  );
}

export default Header;
