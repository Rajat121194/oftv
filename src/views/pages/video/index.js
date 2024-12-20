import React from "react";

const Video = () => {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <video
        src="https://dy0wqffm2s00g.cloudfront.net/videos/YLKdB/preview.mp4"
        autoPlay
        loop
        muted
        style={{ width: "100%", maxWidth: "800px", height: "auto" }}
      />
    </div>
  );
};

export default Video;
