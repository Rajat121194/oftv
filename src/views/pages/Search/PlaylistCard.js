import React from "react";
// import { MdFavorite } from "react-icons/md";
import { colors } from "../../../constants";
import ImageWithFallback from "../../components/Image";

function PlaylistCard({
  video,
  isFocused,
  onMouseOver,
  onClick,
  style = {},
  primaryMenu,
}) {
  const CARD_WIDTH = window.innerWidth / 5;
  const CARD_HEIGHT = CARD_WIDTH * 0.6;

  const playlist = video;
  // const { is_favorite } = playlist;
  const thumbnail = playlist.profile_image?.large || playlist.thumbnail?.[480];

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
        margin: "1rem",
        paddingBottom: "4rem",
        borderRadius: 5,
        border: `0.5rem solid ${
          isFocused && primaryMenu === "Videos" ? colors.primary : "transparent"
        }`,
        direction: "ltr",
        ...style,
      }}
      onMouseOver={onMouseOver}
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
      <div>
        <ImageWithFallback
          src={thumbnail}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            border: "1px solid #777",
            backgroundColor: isFocused ? colors.primary : "transparent",
            ...style?.thumbnailStyle,
          }}
          alt="playlist"
        />

        <div
          style={{
            paddingTop: "0.8rem",
            paddingBottom: "1rem",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            //backgroundColor: isFocused ? colors.primary : "transparent",
          }}
        >
          {/* Title and Creator */}
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "1.2vw",
                  fontWeight: "bold",
                  color: isFocused ? "white" : "#777",
                  padding: "0.2rem",
                }}
              >
                {playlist?.title}
              </h2>
              <span
                style={{
                  fontSize: "1.2vw",
                  fontWeight: "bold",
                  color: isFocused ? "white" : "#777",
                }}
              >
                {playlist.creator?.channel_name}
              </span>
            </div>
            {/* Playlist Duration */}
            <span
              style={{
                alignSelf: "center",
                fontSize: "1.2vw",
                fontWeight: "bold",
                color: isFocused ? "white" : "#777",
                marginRight: "0.5rem",
              }}
            >
              {playlist.duration}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PlaylistCard;
