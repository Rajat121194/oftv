import React, { useRef, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
import VideoCard from "../../components/VideoCard";
import { colors } from "../../../constants";

const Row = ({
  heading,
  data = [],
  isFocused,
  activeIndex,
  setActiveIndex,
  onPlayEpisode,
  primaryMenu,
}) => {
  // const navigate = useNavigate();
  const rowRef = useRef(null);
  const CARD_WIDTH = 150;
  const CARD_HEIGHT = 200;

  // const getEpisodes = (playlist) => {
  //   navigate("/episodes", { state: { playlist } });
  // };

  // Keyboard navigation
  // const handleKeyDown = (e) => {
  //   if (!isFocused || data.length === 0) return;

  //   if (e.key === "ArrowRight") {
  //     if (activeIndex < data.length - 1) {
  //       setActiveIndex((prevIndex) => prevIndex + 1);
  //     }
  //   }

  //   if (e.key === "ArrowLeft") {
  //     if (activeIndex > 0) {
  //       setActiveIndex((prevIndex) => prevIndex - 1);
  //     }
  //   }

  //   if (e.key === "Enter" || e.key === " ") {
  //     onPlayEpisode(data[activeIndex]);
  //   }
  // };

  useEffect(() => {
    if (isFocused && rowRef.current && rowRef.current.children[activeIndex]) {
      rowRef.current.children[activeIndex].scrollIntoView({
        // behavior: "smooth",
        inline: "start",
      });
    }
  }, [activeIndex, isFocused]);

  const handlePlay = (episode, index) => {
    console.log(episode,"episode ..")

  
    onPlayEpisode(episode, index);
  };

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
        {/* Heading */}
        <div
          style={{
            textAlign: "left",
            width: "150px",
            // paddingBottom: "5px",
            marginTop: "1.5vh",
            paddingLeft: "100px",
            fontSize: "1.2vw",
            fontWeight: "bold",
            color: isFocused ? "#fff" : "#ccc",
          }}
        >
          {heading}
        </div>

        {/* Video Cards Row */}
        <div
          ref={rowRef}
          style={{
            display: "flex",
            marginTop: "-0.1vh",
            overflowX: "auto",
            whiteSpace: "nowrap",
            borderRadius: "20px",
            padding: "10px 0 10px 100px",
            direction: "ltr",
            marginLeft: "100px",
          }}
        >
          {data.length > 0 ? (
            data.map((video, index) => (
              <VideoCard
                key={video.unique_id || video.playlist_id}
                video={video}
                // isFocused={activeIndex === index}
                onClick={() => handlePlay(video, index)}
                width={CARD_WIDTH}
                height={CARD_HEIGHT}
                isFocused={
                  isFocused && activeIndex === index && primaryMenu === "Videos"
                }
                primaryMenu={primaryMenu}
                style={{
                  outline:
                    isFocused && activeIndex === index
                      ? `2px solid ${colors.primary}`
                      : "none",
                  borderRadius: "25px",
                  overflow: "hidden",
                }}
              />
            ))
          ) : (
            <div
              style={{
                color: "#999",
                fontSize: "1em",
                padding: "20px",
                textAlign: "center",
              }}
            >
              No videos available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Row;
