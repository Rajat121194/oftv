import { FaPlay } from "react-icons/fa6";
// import { IoMdHeart } from "react-icons/io";
import React from "react";
import "./VideoActionPopup.css";

import "./Menu.css";

import { colors } from "../../constants";

const MenuItem = ({ icon, text, isFocused, onMouseOver, onClick }) => (
  <div
    style={{
      border: isFocused ? "1px solid #fff" : 0,
      borderRadius: 5,
      padding: 5,
    }}
    onMouseOver={onMouseOver}
    onClick={onClick}
  >
    <div
      className="btn"
      style={{
        border: `1px solid ${colors.border}`,
        padding: "10px",
        borderRadius: 15,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "10px",
        fontSize: "5vmin",
        width: "20vw",
      }}
    >
      {icon}
      {text}
    </div>
  </div>
);

const VideoActionPopup = ({
  popupIndex,
  setPopupIndex,
  playVideo,
  toggleFavorite,
}) => {
  const onMouseOver = (index) => {
    setPopupIndex(index);
  };

  const onClick = (index) => {
    if (index === 0) {
      // Play video
      playVideo();
    } else {
      // Toggle Favorite
      toggleFavorite();
    }
  };

  return (
    <div className={`popup focused`} style={{ direction: "ltr" }}>
      <div style={{ marginBottom: 10, fontSize: 22 }}>Lgtv</div>
      <MenuItem
        icon={<FaPlay sizef="50vw" />}
        text="Play"
        isFocused={popupIndex === 0}
        onMouseOver={() => onMouseOver(0)}
        onClick={() => onClick(0)}
      />
      {/* <MenuItem
        icon={<IoMdHeart />}
        text="Back"
        isFocused={popupIndex === 1}
        onMouseOver={() => onMouseOver(1)}
        onClick={() => onClick(1)}
      /> */}
    </div>
  );
};

export default VideoActionPopup;
