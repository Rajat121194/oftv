import React, { useState } from "react";
// import artwork from "../../assets/images/artwork.png";

function ImageWithFallback({ src, ...rest }) {
  // State to manage the image source
  const [imageSrc, setImageSrc] = useState(src);

  const handleImageError = () => {
    // Update to fallback image if the primary image fails to load
    setImageSrc(" ");
  };

  return (
    <img
      src={imageSrc}
      onError={handleImageError}
      alt="alt"
      {...rest} // Apply other props like event handlers
    />
  );
}

export default ImageWithFallback;
