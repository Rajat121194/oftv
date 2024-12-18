const checkFavorites = (list) => {
  let storedFavorites = localStorage.getItem("favorites");
  if (storedFavorites) {
    storedFavorites = JSON.parse(storedFavorites);
  } else {
    storedFavorites = {};
  }

  const listWithFavorites = list.map((item) => {
    if (storedFavorites[item.video_id]) {
      item.is_favorite = true;
    } else {
      item.is_favorite = false;
    }
    return item;
  });

  return [...listWithFavorites];
};

export default checkFavorites;
