import React, { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();
  const rowRef = useRef(null);
  const CARD_WIDTH = 150; // Adjust as per your card size
  const CARD_HEIGHT = 200; // Adjust as per your card size

  // Navigate to episodes page
  const getEpisodes = (playlist) => {
    navigate("/episodes", { state: { playlist } });
  };

  // Handle keyboard navigation for Arrow keys and Enter/Space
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
      onPlayEpisode(data[activeIndex]);
    }
  };

  // Scroll to ensure the active card is in view
  useEffect(() => {
    if (isFocused && rowRef.current && rowRef.current.children[activeIndex]) {
      rowRef.current.children[activeIndex].scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest", // Adjust for vertical alignment if needed
      });
    }
  }, [activeIndex, isFocused]);

  // Play the selected episode
  const handlePlay = (episode, index) => {
    onPlayEpisode(episode, index);
  };

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      style={{
        outline: "none",
      }}
    >
      <div style={{ padding: "1vh 2vw 1vh 0" }}>
        {/* Heading */}
        <div
          style={{
            textAlign: "right",
            width: "200px",
            paddingBottom: "5px",
            fontWeight: "bold",
            fontSize: "1.2em",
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
            marginTop: "1vh",
            overflowX: "auto",
            whiteSpace: "nowrap",
            padding: "10px 0 10px 100px",
            direction: "ltr",
          }}
        >
          {data.length > 0 ? (
            data.map((video, index) => (
              <VideoCard
                key={`${video.unique_id}+${index}` || video.playlist_id}
                video={video}
                onClick={() => handlePlay(video, index)}
                width={CARD_WIDTH}
                height={CARD_HEIGHT}
                isFocused={
                  isFocused &&
                  activeIndex === index &&
                  primaryMenu === "MoreVideos"
                }
                style={{
                  outline:
                    isFocused && activeIndex === index
                      ? `2px solid ${colors.primary}`
                      : "none",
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
