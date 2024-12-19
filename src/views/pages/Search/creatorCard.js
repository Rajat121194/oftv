import React from "react";
import { MdFavorite } from "react-icons/md";
import { colors } from "../../../constants";
import ImageWithFallback from "../../components/Image";

function CreatorCard({
  video,
  isFocused,
  onMouseOver,
  onClick,
  style = {},
  primaryMenu,
}) {
  const CARD_WIDTH = window.innerWidth / 8; // Further reduce width for an even smaller circle
  const CARD_HEIGHT = CARD_WIDTH; // Keep height the same as width for square shape
  const radius = CARD_WIDTH / 10; // Adjust radius proportionally

  const playlist = video;
  const { is_favorite } = playlist;
  const thumbnail = playlist.profile_image?.large || playlist.thumbnail?.[1080];

  return (
    <div>
      <div
        id={playlist.playlist_id}
        style={{
          overflow: "hidden",
          width: `${CARD_WIDTH}px`,
          height: `${CARD_HEIGHT}px`,
          display: "inline-block",
          flex: "0 0 auto",
          position: "relative",
          padding: -2,
          marginLeft: 50,
          borderRadius: "50%", // Make the card circular
          border: `2px solid ${
            isFocused && primaryMenu === "Category"
              ? colors.primary
              : "transparent"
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
            right: "8px", // Adjusted for smaller card
            top: "8px", // Adjusted for smaller card
            cursor: "pointer",
            zIndex: 2,
          }}
        >
          {/* <MdFavorite color={is_favorite ? colors.primary : "#aaa"} size={20} /> */}
        </div>

        {/* Playlist Thumbnail */}
        <ImageWithFallback
          src={thumbnail}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            border: "1px solid #777",
            borderRadius: "50%", // Make the thumbnail circular
            ...style?.thumbnailStyle,
          }}
          alt="playlist"
        />
      </div>

      <h3
        style={{
          display: "flex",
          gap: "1vw",
          marginTop: "1vh",
          justifyContent: "center",
          fontSize: "14px", // Reduced font size for the smaller card
          paddingLeft: "60px",
        }}
      >
        {playlist.nickname}
      </h3>
    </div>
  );
}

export default CreatorCard;
