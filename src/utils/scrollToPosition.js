const scrollToPosition = (container, position, direction = "top") => {
  if (typeof container.scrollTo === "function") {
    // Use scrollTo if it's available
    if (direction === "top") {
      container.scrollTo({
        top: position,
        // behavior: "smooth",
      });
    } else if (direction === "left") {
      container.scrollTo({
        left: position,
        // behavior: "smooth",
      });
    }
  } else {
    // Fallback to scrollTop if scrollTo is not available
    if (direction === "top") {
      container.scrollTop = position;
    } else if (direction === "left") {
      container.scrollLeft = -position;
    }
  }
};

export default scrollToPosition;
