import React, { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { colors } from "../../../constants";
import PlaylistCard from "./PlaylistCard";

const Row = ({
  heading,
  data,
  isFocused,
  activeIndex,
  setActiveIndex,
  primaryMenu,
}) => {
  const navigate = useNavigate();
  const rowRef = useRef(null);

  const getEpisodes = (playlist) => {
    navigate("/episodes", {
      state: { playlist: playlist },
    });
  };

  console.log("active index.....", activeIndex);

  const handleKeyDown = (e) => {
    if (!isFocused || data.length === 0) return;

    if (e.key === "ArrowRight") {
      if (activeIndex < data.length - 1) {
        setActiveIndex((prevIndex) => prevIndex + 1);
      }
    }

    if (e.key === "ArrowLeft") {
      if (activeIndex > 0) {
        setActiveIndex((prevIndex) => prevIndex - 1);
      }
    }

    if (e.key === "Enter" || e.key === " ") {
      getEpisodes(data[activeIndex]);
    }
  };

  useEffect(() => {
    if (isFocused && rowRef.current && rowRef.current.children[activeIndex]) {
      rowRef.current.children[activeIndex].scrollIntoView({
        // behavior: "smooth",
        inline: "center",
      });
    }
  }, [activeIndex, isFocused]);

  return (
    <div
      tabIndex={0}
      // onKeyDown={handleKeyDown}
      style={{
        outline: "none",
        // border: isFocused ? `2px solid white` : "none",
      }}
    >
      <div style={{ padding: "1vh 2vw 1vh 0" }}>
        <div
          style={{ textAlign: "right", width: "100px", paddingBottom: "5px" }}
        >
          {heading}
        </div>
        <div
          ref={rowRef}
          style={{
            display: "flex",
            marginTop: "1vh",
            overflowX: "auto",
            whiteSpace: "nowrap",
            padding: "10px 0 10px 100px",
            direction: "ltr",
          }}
        >
          {data.map((video, index) => (
            <PlaylistCard
              key={`${video.title || video.nickname}${index}`}
              video={video}
              isFocused={
                isFocused && activeIndex === index && primaryMenu === "Search"
              }
              onClick={() => getEpisodes(video)}
              style={{
                outline:
                  isFocused && activeIndex === index
                    ? `2px solid ${colors.primary}`
                    : "none",
                borderRadius: video.nickname ? "50%" : "20%",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Row;
