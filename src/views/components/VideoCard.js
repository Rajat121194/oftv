import React from "react";
import { MdFavorite } from "react-icons/md";
import { colors } from "../../constants";
import ImageWithFallback from "./Image";

function VideoCard({ video, isFocused, onMouseOver, onClick }) {
  const CARD_WIDTH = window.innerWidth / 5;
  const CARD_HEIGHT = CARD_WIDTH * 0.9;

  const { channels, image_url, video_title, is_favorite, isLive } = video;
  const imageSrc = video?.thumbnail?.[480] || video?.featured_image?.[480];
  return (
    <div
      id={video?.unique__id || video?.playlist_id}
      style={{
        overflowY: "hidden",
        width: `${CARD_WIDTH}px`,
        height: `${CARD_HEIGHT}px`,

        display: "inline-block",
        flex: "0 0 auto",
        position: "relative",
        padding: 5,
        gap: "1rem",
        // borderRadius: 20,
        direction: "ltr",
        // overflowY: "hidden", // Ensure this is not cutting off the borders
        overflowX: "visible",
      }}
      onMouseOver={onMouseOver}
      onClick={() => onClick(video)}
    >
      <div
        style={{
          position: "absolute",
          right: "14px",
          top: "14px",
          cursor: "pointer",
          zIndex: 2,
        }}
      >
        {/* <MdFavorite color={is_favorite ? colors.primary : "#aaa"} size={30} /> */}
      </div>

      <ImageWithFallback
        src={imageSrc}
        style={{
          width: "100%",
          height: "13vw",
          border: `0.4rem solid ${isFocused ? colors.primary : "transparent"}`,
          boxSizing: "border-box",
          borderRadius: 5,
        }}
        alt="video"
      />
      <div
        style={{
          display: "flex",
          gap: "1vw",
          marginTop: "1vh",
        }}
      >
        {/* <ImageWithFallback
          src={video?.creator?.profile_image?.small}
          style={{
            width: "30px",
            height: "30px",
            borderRadius: "50%",
          }}
          alt="logo"
        /> */}

        <div
          className="wrap-text"
          style={{
            fontSize: "1.2vw",
            fontWeight: "bold",
            maxHeight: "3em",
            lineHeight: "1.5em",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "block",
            wordWrap: "break-word",
          }}
        >
          {video?.title || video?.nickname}
          <div
            style={{
              opacity: 0.9,
              fontSize: "1.2vw",
              fontWeight: "bold",
              marginTop: "5px",
            }}
          >
            {video?.creator?.channel_name}
          </div>
        </div>
      </div>
    </div>
  );
}

export default VideoCard;
