const keyEvents = {
  ArrowLeft: "ArrowLeft",
  ArrowRight: "ArrowRight",
  ArrowUp: "ArrowUp",
  ArrowDown: "ArrowDown",
  Enter: "Enter",
  Back: "Back",
};

const getKeyEvent = (e) => {
  console.log("..e", e);

  if (e.code === "ArrowLeft" || e.keyCode === 37) {
    return keyEvents["ArrowLeft"];
  } else if (e.code === "ArrowRight" || e.keyCode === 39) {
    return keyEvents["ArrowRight"];
  } else if (e.code === "ArrowUp" || e.keyCode === 38) {
    return keyEvents["ArrowUp"];
  } else if (e.code === "ArrowDown" || e.keyCode === 40) {
    return keyEvents["ArrowDown"];
  } else if (e.code === "Enter" || e.keyCode === 13) {
    return keyEvents["Enter"];
  } else if (
    e.code?.toLowerCase()?.includes("back") ||
    e.code === "Escape" ||
    e.keyCode === 10009 ||
    e.keyCode === 461
  ) {
    return keyEvents["Back"];
  }
};

export { keyEvents, getKeyEvent };
