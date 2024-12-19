import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useStateRef from "react-usestateref";
import SearchInput from "../../components/SearchInput";
import Header from "../../components/Header";
import PlaylistCard from "./PlaylistCard";
import { colors } from "../../../constants";
import NoResults from "../../components/NoResults";
import scrollToPosition from "../../../utils/scrollToPosition";
import { getKeyEvent, keyEvents } from "../../../utils/keyEvents";
import SideDrawer from "../../components/SideDrawer";
const SCROLL_THRESHOLD = 0.8;

function Creators() {
  const CARD_WIDTH = window.innerWidth / 5;
  const CARD_HEIGHT = CARD_WIDTH * 0.93;

  const navigate = useNavigate();
  const [videosLoading, setVideosLoading] = useStateRef(false);
  const [searching, setSearching] = useState(false);
  const [videos, setVideos, videosRef] = useStateRef([]);
  const [genres, setGenres, genresRef] = useStateRef([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [primaryMenu, setPrimaryMenu, primaryMenuRef] = useStateRef("Videos");
  const [focusedVideoIndex, setFocusedVideoIndex, focusedVideoIndexRef] =
    useStateRef(0);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef(null);
  const scrollRefVideos = useRef(null);
  const searchInputRef = useRef(null);
  useEffect(() => {
    // Load genres
    const creators = window.offtvDataStore?.creators?.data;
    setGenres(creators?.genres || []);
    if (creators?.genres?.length) {
      setSelectedCategory(creators.genres[0]?.name);
    }
  }, []);

  useEffect(() => {
    const getPlaylists = async (selectedCategory) => {
      try {
        const apiUrl = `https://api.of.tv/v0/pages/creators/?genre=${selectedCategory}`;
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

    if (selectedCategory) {
      getPlaylists(selectedCategory);
    }
  }, [selectedCategory]);

  const handleCategoryNavigation = (action, currentIndex) => {
    if (action === keyEvents.ArrowUp) {
      setPrimaryMenu("Header"); // Focus on Header
    } else if (
      action === keyEvents.ArrowRight &&
      currentIndex < genres.length - 1
    ) {
      const nextIndex = currentIndex + 1;
      setSelectedCategory(genres[nextIndex]?.name);
      containerRef.current.children[nextIndex]?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
      });
    } else if (action === keyEvents.ArrowLeft) {
      if (currentIndex === 0) {
        setIsDrawerVisible(true);
        setPrimaryMenu("Drawer");
      } else if (currentIndex > 0) {
        const prevIndex = currentIndex - 1;
        setSelectedCategory(genres[prevIndex]?.name);
        containerRef.current.children[prevIndex]?.scrollIntoView({
          behavior: "smooth",
          inline: "center",
        });
      }
    } else if (action === keyEvents.ArrowDown) {
      setPrimaryMenu("Videos");
      setFocusedVideoIndex(0);
    }
  };

  const handleVideoNavigation = (action) => {
    const videosPerRow = Math.floor(window.innerWidth / CARD_WIDTH);
    const totalVideos = videosRef.current.length;
    const totalRows = Math.ceil(totalVideos / videosPerRow);
    const currentRow = Math.floor(focusedVideoIndexRef.current / videosPerRow);
    const currentCol = focusedVideoIndexRef.current % videosPerRow;

    if (action === keyEvents.ArrowUp) {
      if (currentRow > 0) {
        setFocusedVideoIndex(focusedVideoIndexRef.current - videosPerRow);
      } else {
        setPrimaryMenu("Category");
      }
    } else if (action === keyEvents.ArrowDown) {
      if (currentRow < totalRows - 1) {
        setFocusedVideoIndex(
          Math.min(focusedVideoIndexRef.current + videosPerRow, totalVideos - 1)
        );
      }
    } else if (action === keyEvents.ArrowRight) {
      if (
        currentCol < videosPerRow - 1 &&
        focusedVideoIndexRef.current < totalVideos - 1
      ) {
        setFocusedVideoIndex(focusedVideoIndexRef.current + 1);
      } else if (currentRow < totalRows - 1) {
        setFocusedVideoIndex((currentRow + 1) * videosPerRow);
      }
    } else if (action === keyEvents.ArrowLeft) {
      if (currentCol > 0) {
        setFocusedVideoIndex(focusedVideoIndexRef.current - 1);
      } else if (currentRow > 0) {
        setFocusedVideoIndex(
          (currentRow - 1) * videosPerRow + (videosPerRow - 1)
        );
      } else if (currentCol === 0) {
        setIsDrawerVisible(true);
        setPrimaryMenu("Drawer");
      }
    } else if (action === keyEvents.Enter) {
      const selectedVideo = videosRef.current[focusedVideoIndexRef.current];
      navigate("/episodes", { state: { playlist: selectedVideo } });
    }

    const container = scrollRefVideos.current;
    setTimeout(() => {
      const videoElement = container?.children[focusedVideoIndexRef.current];
      if (videoElement) {
        videoElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "center",
        });
      }
    }, 100);
  };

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
    if (primaryMenu !== "Popup") {
      // Check if popup is not open
      setPrimaryMenu("Videos");
      setFocusedVideoIndex(index);
    }
  };

  const getEpisodes = (playlist) => {
    navigate("/episodes", {
      state: { playlist: playlist },
    });
  };

  const handleCloseDrawer = () => {
    setIsDrawerVisible(false);
    setPrimaryMenu("Videos");
  };

  const handleDrawerSelect = (index) => {
    console.log("Drawer item selected:", index);
    handleCloseDrawer();
  };

  const handleMouseEnter = () => {
    setIsDrawerVisible(true);
  };

  const handleMouseLeave = () => {
    setIsDrawerVisible(false);
  };
  const handleSubmit = (value) => {
    console.log("dataaa", value);
    setSearchQuery(value);
  };
  return (
    <div>
      <div style={{ display: "flex" }}>
        <Header isFocused={primaryMenu === "Header"} />
        <div style={{ marginLeft: "3rem" }}>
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
          backgroundColor: "#555",
          paddingTop: "10px",
        }}
      >
        <h3 style={{ marginLeft: "3rem" }}>Categories</h3>
        <div
          ref={containerRef}
          style={{
            display: "flex",
            overflowX: "auto",
            padding: "10px",
            whiteSpace: "nowrap",
            justifyContent: "space-around",
          }}
        >
          {genres.map((genre, index) => (
            <div
              key={index}
              style={{
                padding: "10px 20px",
                cursor: "pointer",
                borderBottom:
                  selectedCategory === genre.name
                    ? `2px solid ${colors.primary}`
                    : "none",
                fontWeight: selectedCategory === genre.name ? "bold" : "normal",
                color: selectedCategory === genre.name ? "black" : "white",
                color: selectedCategory === genre.name ? "white" : "white",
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
        <SideDrawer
          isVisible={isDrawerVisible}
          onClose={handleCloseDrawer}
          items={["Item 1", "Item 2", "Item 3"]}
          onSelect={handleDrawerSelect}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        />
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
