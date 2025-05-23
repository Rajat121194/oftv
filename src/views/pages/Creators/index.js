/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useStateRef from "react-usestateref";
import SearchInput from "./SearchInput";
// import Header from "../../components/Header";
import PlaylistCard from "./PlaylistCard";
import { colors } from "../../../constants";
import NoResults from "../../components/NoResults";
import scrollToPosition from "../../../utils/scrollToPosition";
import { getKeyEvent, keyEvents } from "../../../utils/keyEvents";
// import SideDrawer from "../../components/SideDrawer";
import { useDrawer } from "../../../context/DrawerContext";

import { BASE_API_URL } from "../../../utils/apiUrls";
const SCROLL_THRESHOLD = 0.8;

function Creators() {
  // const CARD_WIDTH = window.innerWidth / 5;
  // const CARD_HEIGHT = CARD_WIDTH * 0.93;

  const navigate = useNavigate();
  const [videosLoading, setVideosLoading] = useStateRef(false);
  // const [searching, setSearching] = useState(false);
  const [videos, setVideos, videosRef] = useStateRef([]);
  const [genres, setGenres, genresRef] = useStateRef([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [currentSelectedCategory, setCurrentSelectedCategory] = useState("");

  const [primaryMenu, setPrimaryMenu, primaryMenuRef] = useStateRef("Videos");
  const [focusedVideoIndex, setFocusedVideoIndex, focusedVideoIndexRef] =
    useStateRef(0);
  const [focusedCategory, setFocusedCategory, focusedCategoryRef] =
    useStateRef("");
  const { isDrawerVisible, setIsDrawerVisible } = useDrawer();
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef(null);
  const scrollRefVideos = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (isDrawerVisible) {
      setPrimaryMenu("SideDrawer");
    } else {
      setPrimaryMenu("Category");
    }
  }, [isDrawerVisible]);

  useEffect(() => {
    // Load genres
    const creators = window.offtvDataStore?.creators?.data;
    setGenres(creators?.genres || []);
    if (creators?.genres?.length) {
      setFocusedCategory(creators.genres[0]?.name);
      setSelectedCategory(creators.genres[0]?.name);
    }
  }, []);

  const getPlaylists = async (selectedCategory) => {
    try {
      const apiUrl = `${BASE_API_URL}/pages/creators/?genre=${selectedCategory}&q=${searchQuery}`;
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(`Failed to fetch playlists: ${response.statusText}`);
      }

      const data = await response.json();
      setVideos(data.data.creators);
    } catch (error) {
      console.error("Error fetching playlists:", error.message);
    }
  };
  useEffect(() => {
    // if (selectedCategory) {
    getPlaylists(selectedCategory);
    // }
  }, []);

  const handleSearch = (action, currentIndex) => {
    if (action === keyEvents.ArrowDown) {
      setPrimaryMenu("Category");
    }
  };

  const handleCategoryNavigation = (action, currentIndex) => {
    if (action === keyEvents.ArrowUp) {
      setPrimaryMenu("Search");
      handleSearch(action, currentIndex);
    } else if (
      action === keyEvents.ArrowRight &&
      currentIndex < genres.length - 1
    ) {
      const nextIndex = currentIndex + 1;
      setFocusedCategory(genres[nextIndex]?.name);
      setSelectedCategory(genres[nextIndex]?.name);
      containerRef.current.children[nextIndex]?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
      });
    } else if (action === keyEvents.ArrowLeft) {
      if (currentIndex === 0) {
        // setPrimaryMenu("Drawer");
        setIsDrawerVisible(true);
      } else if (currentIndex > 0) {
        const prevIndex = currentIndex - 1;
        setFocusedCategory(genres[prevIndex]?.name);
        setSelectedCategory(genres[prevIndex]?.name);
        containerRef.current.children[prevIndex]?.scrollIntoView({
          behavior: "smooth",
          inline: "center",
        });
      }
    } else if (action === keyEvents.ArrowDown) {
      setPrimaryMenu("Videos");
      setFocusedVideoIndex(0);
    } else if (action === keyEvents.Enter) {
      setSelectedCategory(focusedCategory);
      setCurrentSelectedCategory(focusedCategory);
      getPlaylists(focusedCategory);
    }
  };

  const handleVideoNavigation = (action) => {
    const container = scrollRefVideos.current;
    // const videosPerRow = Math.floor(container.offsetWidth / CARD_WIDTH);
    const totalVideos = videosRef.current.length;
    const totalRows = Math.ceil(totalVideos / 3);
    const currentIndex = focusedVideoIndexRef.current;
    const currentRow = Math.floor(currentIndex / 3);
    const currentCol = currentIndex % 3;

    let nextIndex = currentIndex;

    if (action === keyEvents.ArrowUp) {
      if (currentRow > 0) {
        const prevRowStart = (currentRow - 1) * 3;
        nextIndex = prevRowStart + currentCol;

        // Ensure the next index is within bounds
        if (nextIndex >= totalVideos) {
          nextIndex = totalVideos - 1;
        }
      } else {
        setPrimaryMenu("Category");
        return;
      }
    } else if (action === keyEvents.ArrowDown) {
      if (currentRow < totalRows - 1) {
        const nextRowStart = (currentRow + 1) * 3;
        nextIndex = nextRowStart + currentCol;

        // Ensure the next index is within bounds
        if (nextIndex >= totalVideos) {
          nextIndex = totalVideos - 1;
        }
      }
    } else if (action === keyEvents.ArrowLeft) {
      // if (currentIndex > 0) {
      //   nextIndex = currentIndex - 1;
      // } else {
      //   // setPrimaryMenu("Drawer");
      //   setIsDrawerVisible(true);
      //   return;
      // }
      if (currentCol === 0) {
        // First column of any row
        setIsDrawerVisible(true);
        return;
      } else {
        nextIndex = currentIndex - 1;
      }
      
    } else if (action === keyEvents.ArrowRight) {
      if (currentIndex < totalVideos - 1) {
        nextIndex = currentIndex + 1;
      }
    } else if (action === keyEvents.Enter) {
      const selectedVideo = videosRef.current[currentIndex];



      console.log("playlist episodes  enter..", selectedVideo)
   


      navigate("/episodes", { state: { playlist: selectedVideo } });
      return;
    } else if (action === keyEvents.Back) {
      navigate(-1);
      return;
    }

    // Update the focused video index
    setFocusedVideoIndex(nextIndex);

    // Ensure scrolling to the focused element
    setTimeout(() => {
      const videoElement = container?.children[nextIndex];
      if (videoElement) {
        videoElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "center",
        });
      }
    }, 100);
  };
  console.log("primaryy menuu is ..", primaryMenu);
  useEffect(() => {
    const handleKeyDown = (e) => {
      const action = getKeyEvent(e);

      if (primaryMenuRef.current === "Header") {
        if (action === keyEvents.ArrowDown) {
          setPrimaryMenu("Category");
        } else if (action === keyEvents.Enter) {
          navigate(-1);
        }
      } else if (primaryMenuRef.current === "Category") {
        const currentIndex = genres.findIndex(
          (g) => g.name === selectedCategory
        );
        handleCategoryNavigation(action, currentIndex);
      } else if (primaryMenuRef.current === "Videos") {
        handleVideoNavigation(action);
      } else if (primaryMenuRef.current === "Search") {
        setPrimaryMenu("Search");
        handleSearch(action);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [genres, selectedCategory, focusedVideoIndex]);

  useEffect(() => {
    if (primaryMenu === "Videos") {
      const container = scrollRefVideos.current;
      const videoElement = container.children[focusedVideoIndex];
      if (videoElement) {
        const containerHeight = container.clientHeight;
        const videoTop = videoElement.offsetTop;
        const videoBottom = videoTop + videoElement.clientHeight;

        const threshold = containerHeight * SCROLL_THRESHOLD;
        const scrollTop = container.scrollTop;
        const scrollBottom = scrollTop + containerHeight;

        if (
          videoTop < scrollTop + threshold ||
          videoBottom > scrollBottom - threshold
        ) {
          scrollToPosition(
            container,
            videoTop - containerHeight * 0.5 + videoElement.clientHeight * 0.5
          );
        }
      }
    }
  }, [primaryMenu, focusedVideoIndex]);
  const videoMouseOver = (index) => {
    // Check if popup is not open
    setPrimaryMenu("Videos");
    setFocusedVideoIndex(index);

    // // Get the container and ensure we scroll to the hovered video
    // const container = scrollRefVideos.current;
    // const totalVideos = videosRef.current.length;

    // if (container && index < totalVideos) {
    //   const videoElement = container.children[index];
    //   if (videoElement) {
    //     videoElement.scrollIntoView({
    //       behavior: "smooth",
    //       block: "center",
    //       inline: "center",
    //     });
    //   }
    // }
  };

  const getEpisodes = (playlist) => {


     console.log("playlist episodes ..", playlist)



    navigate("/episodes", {
      state: { playlist: playlist },
    });
  };

  // const handleCloseDrawer = () => {
  //   setIsDrawerVisible(false);
  //   setPrimaryMenu("Videos");
  // };

  // const handleDrawerSelect = (index) => {
  //   console.log("Drawer item selected:", index);
  //   handleCloseDrawer();
  // };

  // const handleMouseEnter = () => {
  //   setIsDrawerVisible(true);
  // };

  // const handleMouseLeave = () => {
  //   setIsDrawerVisible(false);
  // };
  const handleSubmit = (value) => {
    console.log("dataaa", value);
    setSearchQuery(value);
  };
  return (
    <div>
      <div style={{ display: "flex" }}>
        {/* <Header isFocused={primaryMenu === "Header"} /> */}
        <div
          style={{ marginLeft: "5rem", position: "relative", top: "0.5rem" }}
        >
          <SearchInput
            inputRef={searchInputRef}
            isFocused={primaryMenu === "Search"}
            onSubmit={handleSubmit}
            onClick={() => {
              setPrimaryMenu("Search");
            }}
          />
        </div>
      </div>
      <div
        style={{
          backgroundColor: "#2e2e2e",
          paddingLeft: "0.7rem",
          paddingRight: "0.7rem",
        }}
      >
        <h2 style={{ marginLeft: "4rem", position: "relative", top: "0.6rem" }}>
          Categories
        </h2>
        <div
          ref={containerRef}
          style={{
            display: "flex",
            overflowX: "auto",
            alignContent: "center",
            paddingBottom: "15px",
            whiteSpace: "nowrap",
            // justifyContent: "space-around",
            gap: 20,
            marginLeft: "4vw",
          }}
        >
          {/* {genres.map((genre, index) => (
            <div
              key={index}
              style={{
                padding: "10px 20px",
                cursor: "pointer",
                fontSize: "1.2vw",

                borderBottom:
                  selectedCategory === genre.name
                    ? `2px solid ${colors.primary}`
                    : "none",
                fontWeight: selectedCategory === genre.name ? "bold" : "normal",
                color: selectedCategory === genre.name ? "black" : "white",

                backgroundColor:
                  selectedCategory === genre.name ? colors.primary : "",
                borderRadius: "10%",
                outline: "none",
              }}
              onClick={() => {
                setSelectedCategory(genre?.name);
              }}
            >
              {genre.name}
            </div>
          ))} */}
          {genres.map((genre, index) => (
            <div
              key={index}
              style={{
                padding: "10px 20px",
                cursor: "pointer",
                fontSize: "1.2vw",
                borderBottom:
                  selectedCategory === genre.name
                    ? `2px solid ${colors.primary}`
                    : "none",
                fontWeight: selectedCategory === genre.name ? "bold" : "normal",
                backgroundColor:
                  focusedCategory === genre.name
                    ? colors.primary
                    : currentSelectedCategory === genre.name
                    ? "white"
                    : "grey",
                color:
                  focusedCategory === genre.name
                    ? "white"
                    : selectedCategory === genre.name
                    ? "black"
                    : "black",
                borderRadius: "10px",
                outline: "none",
              }}
              onClick={() => {
                setSelectedCategory(genre?.name);
                setFocusedCategory(genre?.name);
                setCurrentSelectedCategory(genre?.name);
              }}
              onMouseOver={() => {
                setSelectedCategory(genre?.name);
                setFocusedCategory(genre?.name);
              }}
            >
              {genre.name}
            </div>
          ))}
        </div>
      </div>
      <div
        ref={scrollRefVideos}
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          overflowY: "scroll",
          padding: "10px",
        }}
      >
        {" "}
        {/* <SideDrawer
          isVisible={isDrawerVisible}
          onClose={handleCloseDrawer}
          items={["Item 1", "Item 2", "Item 3"]}
          onSelect={handleDrawerSelect}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        /> */}
        {videos.map((video, index) => (
          <PlaylistCard
            key={video.playlist_id}
            video={video}
            onMouseOver={() => videoMouseOver(index)}
            isFocused={primaryMenu === "Videos" && focusedVideoIndex === index}
            onClick={getEpisodes}
          />
        ))}
      </div>
      {!videos.length && !videosLoading && <NoResults />}
    </div>
  );
}

export default Creators;
