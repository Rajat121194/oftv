const toggleFavorite = (item) => {
  console.log(">>toggleFavorite", item);

  let storedFavorites = localStorage.getItem("favorites");
  if (storedFavorites) {
    storedFavorites = JSON.parse(storedFavorites);
  } else {
    storedFavorites = {};
  }

  if (storedFavorites[item.video_id]) {
    // Remove from favorite
    delete storedFavorites[item.video_id];
  } else {
    // Add to favorites
    storedFavorites[item.video_id] = item;
  }

  localStorage.setItem("favorites", JSON.stringify(storedFavorites));
  return storedFavorites;
};

export default toggleFavorite;
