import React from "react";
// import { MdFavorite } from "react-icons/md";
import { colors } from "../../../constants";
import ImageWithFallback from "../../components/Image";

function PlaylistCard({ video, isFocused, onMouseOver, onClick }) {
  const CARD_WIDTH = window.innerWidth / 4;
  const CARD_HEIGHT = CARD_WIDTH * 0.6;

  const playlist = video;
  // const { is_favorite } = playlist;
  const thumbnail = playlist.featured_image?.[480];

  return (
    <div
      id={playlist.playlist_id}
      style={{
        overflowY: "hidden",
        width: `${CARD_WIDTH}px`,
        height: `${CARD_HEIGHT}px`,
        display: "inline-block",
        flex: "0 0 auto",
        position: "relative",
        padding: 5,
        borderRadius: 5,
        border: `2px solid ${isFocused ? colors.primary : "transparent"}`,
        backgroundColor: isFocused ? colors.primary : "#2e2e2e",
        direction: "ltr",
        margin: "1rem",
      }}
      onMouseOver={() => onMouseOver()}
      onClick={() => onClick(playlist)}
    >
      {/* Favorite Icon */}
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

      {/* Playlist Thumbnail */}
      <ImageWithFallback
        src={thumbnail}
        style={{
          width: "100%",
          height: "13vw",
          //border: "1px solid #777",
          // borderRadius: 20,
        }}
        alt="playlist"
      />

      {/* Playlist Title and Creator */}
      <div
        style={{
          display: "flex",
          gap: "1vw",
          marginTop: "1vh",
          marginBottom: "3vh",
          backgroundColor: isFocused ? colors.primary : "transparent",
        }}
      >
        {/* Creator's Avatar */}
        {/* <ImageWithFallback
          src={playlist?.profile_image?.small}
          style={{
            width: "30px",
            height: "30px",
            borderRadius: "50%",
          }}
          alt="creator-logo"
        /> */}

        {/* Playlist Title and Channel Name */}
        <div
          className="wrap-text"
          style={{
            fontSize: "18px",
            maxHeight: "3em",
            lineHeight: "1.5em",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "block",
            wordWrap: "break-word",
            textAlign: "center",
          }}
        >
          {/* {playlist?.of_handle} */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              textAlign: "center",
            }}
          >
            <div
              style={{
                opacity: 0.9,
                fontSize: "1.2vw",
                fontWeight: "bold",
              }}
            >
              {playlist?.channel_name}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PlaylistCard;
