import React, { useState } from "react";
import { IoInformationCircle, IoShareSocial, IoMenu } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import "./Menu.css";

import { colors } from "../../constants";

const MenuBurger = ({ onClick, isFocused }) => (
  <div
    className="btn"
    style={{
      position: "absolute",
      right: "5vw",
      top: "5vh",
      border: isFocused ? "1px solid #fff" : 0,
      borderRadius: 5,
      padding: 5,
    }}
    onClick={onClick}
  >
    <IoMenu size={35} />
  </div>
);

const MenuItem = ({ icon, text, isFocused, onClick }) => (
  <div
    className={`menu-item ${isFocused ? "focused" : ""}`}
    style={{
      border: "1px solid #fff",
      borderRadius: 5,
      padding: 5,
    }}
  >
    <div
      className="btn-menu"
      style={{
        border: `1px solid ${colors.border}`,
        padding: "10px",
        borderRadius: 15,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "10px",
        fontSize: "1vw",
        width: "25vw",
      }}
      onClick={onClick}
    >
      {icon}
      {text}
    </div>
  </div>
);

const Menu = ({ isFocused, focusedIndex, onClick }) => {
  const navigate = useNavigate();

  const menuItemClick = () => {
    navigate("/about");
  };

  return (
    <>
      <MenuBurger onClick={() => onClick()} />
      <div className={`menu ${isFocused ? "focused" : ""}`}>
        <MenuItem
          icon={<IoInformationCircle />}
          text="About"
          isFocused={focusedIndex === 0}
          onClick={() => menuItemClick()}
        />

        {/* <MenuItem
          icon={<IoShareSocial />}
          isFocused={focusedIndex === 1}
        /> */}
      </div>
    </>
  );
};

export default Menu;
