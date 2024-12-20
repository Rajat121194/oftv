import React from "react";
import { MdFavorite } from "react-icons/md";
import { colors } from "../../../constants";
import ImageWithFallback from "../../components/Image";

function VideoCard({ video, isFocused, onMouseOver, onClick }) {
  const CARD_WIDTH = window.innerWidth / 5;
  const CARD_HEIGHT = CARD_WIDTH * 0.9;

  return (
    <div
      id={video.video_id}
      style={{
        overflowY: "hidden",
        width: `${CARD_WIDTH}px`,
        height: `${CARD_HEIGHT}px`,
        display: "inline-block",
        flex: "0 0 auto",
        position: "relative",
        padding: 5,
        borderRadius: 20,
        border: `2px solid ${isFocused ? colors.primary : "transparent"}`,
        direction: "ltr",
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
        src={video?.thumbnail?.[1080]}
        style={{
          width: "100%",
          height: "13vw",
          border: "1px solid #777",
          borderRadius: 20,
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
        <ImageWithFallback
          src={video?.creator?.profile_image?.small}
          style={{
            width: "30px",
            height: "30px",
            borderRadius: "50%",
          }}
          alt="logo"
        />

        <div
          className="wrap-text"
          style={{
            fontSize: "1.5vw",
            maxHeight: "3em",
            lineHeight: "1.5em",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "block",
            wordWrap: "break-word",
          }}
        >
          <p>{video?.title}</p>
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
