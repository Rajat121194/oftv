/* eslint-disable react-hooks/exhaustive-deps */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useStateRef from "react-usestateref";
import SearchInput from "../../components/SearchInput";
// import Header from "../../components/Header";
import PlaylistCard from "./PlaylistCard";
import CreatorCard from "./creatorCard";
// import SideDrawer from "../../components/SideDrawer";
// import scrollToPosition from "../../../utils/scrollToPosition";
import { getKeyEvent, keyEvents } from "../../../utils/keyEvents";
import { useDrawer } from "../../../context/DrawerContext";
import { sendAnalyticsEvent } from "../../../utils/analytics";
import { SEARCH_API_URL } from "../../../utils/apiUrls";

const Search = () => {
  const navigate = useNavigate();
  const [videos, setVideos, videosRef] = useStateRef([]);
  const [genres, setGenres, genresRef] = useStateRef([]);
  const [selectedCategory, setSelectedCategory, selectedCategoryRef] =
    useStateRef("");
  const [primaryMenu, setPrimaryMenu, primaryMenuRef] = useStateRef("Category");
  const [focusedVideoIndex, setFocusedVideoIndex, focusedVideoIndexRef] =
    useStateRef(0);
  const { isDrawerVisible, setIsDrawerVisible } = useDrawer();
  const [searchQuery, setSearchQuery] = useState("");

  const containerRef = useRef(null);
  const scrollRefVideos = useRef(null);
  const searchInputRef = useRef(null);
  const [searchLoading, setSearchloading] = useState(false);
  const getEpisodes = (playlist) => {






    navigate("/episodes", {
      state: { playlist: playlist },
    });
  };

  useEffect(() => {
    if (isDrawerVisible) {
      setPrimaryMenu("SideDrawer");
    } else {
      setPrimaryMenu("Search");
    }
  }, [isDrawerVisible]);

  useEffect(() => {
    const creators = window.offtvDataStore?.search?.data;
    setGenres(creators?.[0]?.hits || []);
    setVideos(creators?.[1]?.hits || []);
    if (creators?.[0]?.hits?.length > 0) {
      setSelectedCategory(creators[0].hits[0].unique_id);
    }
  }, [searchLoading]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const action = getKeyEvent(e);

      if (primaryMenuRef.current === "Header") {
        if (action === keyEvents.ArrowDown) setPrimaryMenu("Search");
        if (action === keyEvents.Enter) navigate(-1);
      } else if (primaryMenuRef.current === "Search") {
        if (action === keyEvents.ArrowUp) setPrimaryMenu("Header");
        if (action === keyEvents.ArrowDown) setPrimaryMenu("Category");
        if (action === keyEvents.ArrowLeft) setIsDrawerVisible(true);
        if (action === keyEvents.Enter) handleSubmit(searchQuery);
      } else if (primaryMenuRef.current === "Category") {
        const currentIndex = genresRef.current.findIndex(
          (g) => g.unique_id === selectedCategoryRef.current
        );
        handleCategoryNavigation(action, currentIndex);
      } else if (primaryMenuRef.current === "Videos") {
        handleVideoNavigation(action);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [genres, selectedCategory, focusedVideoIndex, searchQuery]);

  const handleCategoryNavigation = (action, currentIndex) => {
    if (action === keyEvents.ArrowUp) {
      setPrimaryMenu("Search");
    } else if (action === keyEvents.Enter) {
      const selectedGenre = genres[currentIndex];
      if (selectedGenre) getEpisodes(selectedGenre);
    } else if (
      action === keyEvents.ArrowRight &&
      currentIndex < genres.length - 1
    ) {
      const nextIndex = currentIndex + 1;
      setSelectedCategory(genres[nextIndex]?.unique_id);
      containerRef.current.children[nextIndex]?.scrollIntoView({
        // behavior: "smooth",
        inline: "center",
      });
    } else if (action === keyEvents.ArrowLeft) {
      if (currentIndex === 0) {
        // setPrimaryMenu("Drawer");
        setIsDrawerVisible(true);
      } else if (currentIndex > 0) {
        const prevIndex = currentIndex - 1;
        setSelectedCategory(genres[prevIndex]?.unique_id);
        containerRef.current.children[prevIndex]?.scrollIntoView({
          // behavior: "smooth",
          inline: "center",
        });
      }
    } else if (action === keyEvents.ArrowDown) {
      setPrimaryMenu("Videos");
      setFocusedVideoIndex(0);
    }
  };

  const handleVideoNavigation = (action) => {
    const videosPerRow = 4;
    const rowIndex = Math.floor(focusedVideoIndexRef.current / videosPerRow);
    const colIndex = focusedVideoIndexRef.current % videosPerRow;
    const totalRows = Math.ceil(videosRef.current.length / videosPerRow);

    if (action === keyEvents.ArrowUp) {
      if (rowIndex === 0) {
        setPrimaryMenu("Category");
      } else {
        const newIndex = focusedVideoIndexRef.current - videosPerRow;
        setFocusedVideoIndex(newIndex);
        scrollToPosition(scrollRefVideos.current, newIndex);
      }
    } else if (action === keyEvents.ArrowDown) {
      if (rowIndex < totalRows - 1) {
        const newIndex = focusedVideoIndexRef.current + videosPerRow;
        setFocusedVideoIndex(newIndex);
        scrollToPosition(scrollRefVideos.current, newIndex);
      }
    } else if (
      action === keyEvents.ArrowRight &&
      focusedVideoIndexRef.current < videosRef.current.length - 1
    ) {
      const newIndex = focusedVideoIndexRef.current + 1;
      setFocusedVideoIndex(newIndex);
      scrollToPosition(scrollRefVideos.current, newIndex);
    } else if (
      action === keyEvents.ArrowLeft &&
      focusedVideoIndexRef.current >= 0
    ) {
      if (focusedVideoIndexRef.current === 0 || colIndex === 0) {
        // setPrimaryMenu("Drawer");
        setIsDrawerVisible(true);
      } else {
        const newIndex = focusedVideoIndexRef.current - 1;
        setFocusedVideoIndex(newIndex);
        scrollToPosition(scrollRefVideos.current, newIndex);
      }
    } else if (action === keyEvents.Enter) {
      // Call the gotoVideoPlayer function with the unique_id of the focused video
      const focusedVideo = videosRef.current[focusedVideoIndexRef.current];
      gotoVideoPlayer(focusedVideo);
    }
  };

  const scrollToPosition = (scrollContainer, index) => {
    const focusedElement = scrollContainer?.children?.[index];
    if (focusedElement) {
      focusedElement.scrollIntoView({
        // behavior: "smooth",
        block: "center",
        inline: "center",
      });
    }
  };

  const search = useCallback(async () => {
    try {
      if (!searchQuery) {
        return;
      }
      if (!window.offtvDataStore) {
        window.offtvDataStore = {};
      }
      setSearchloading(true);
      const cacheKey = "search";
      const cacheDuration = 10 * 60 * 1000;

      const apiUrl = `${SEARCH_API_URL}/all?limit=50&offset=0&q=${searchQuery}`;
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(
          ` Failed to fetch search videos: ${response.statusText}`
        );
      }
      const data = await response.json();

      const searchVideos = [...data.results];

      [searchVideos[0], searchVideos[1]] = [searchVideos[1], searchVideos[0]];

      console.log("All search videos ....", searchVideos);
      const cacheExpiry = Date.now() + cacheDuration;
      window.offtvDataStore[cacheKey] = {
        data: searchVideos,
        expiry: cacheExpiry,
        storedAt: new Date().toISOString(),
      };

      console.log(`Data for key "${cacheKey}" cached in window.offtvDataStore`);
    } catch (error) {
      console.error("Error fetching creators:", error.message);
    } finally {
      setSearchloading(false);
    }
  });

  useEffect(() => {
    search();
  }, [searchQuery]);

  const handleSubmit = (value) => {
    console.log("dataaa", value);
    setSearchQuery(value);
  };

  // const handleCloseDrawer = () => {
  //   setIsDrawerVisible(false);
  //   setPrimaryMenu("Videos");
  // };

  useEffect(() => {
    if (primaryMenu === "Search") {
      searchInputRef.current?.focus();
    }
  }, [primaryMenu]);
  // const handleMouseEnter = () => {
  //   setIsDrawerVisible(true);
  // };

  // const handleMouseLeave = () => {
  //   setIsDrawerVisible(false);
  // };

  const gotoVideoPlayer = (video) => {

console.log("video in goto player //", video)
    // const analyticsPayload = {
    //   app: "LGTV", 
    //   captured_at: new Date().toISOString(),
    //   creator_unique_id:video?.creator?.unique_id,
    //   destination: `https://onlyfans.com/${video?.creator?.of_handle}`,
    //   link_type: "BUTTON",
    //   location: `/v/${video.unique_id}`,
    //   page_type: "VIDEO",
    //   referer: "",
    //   screen_width: window.innerWidth,
    //   screen_height: window.innerHeight,
    //   // // // user_agent: getUserAgentDetails(),
    //   video_unique_id: video.unique_id,
    //   additional_data: {},
    // };
    
    // // Send analytics event
    // sendAnalyticsEvent("link_clicks", analyticsPayload);
    sendAnalyticsEvent("page_views", {
      app: "LGTV",
      captured_at: new Date().toISOString(),
      location: `/v/${video?.unique_id}`,
      page_type:"VIDEO",
      referer: "",
      screen_height: window.innerHeight,
      screen_width: window.innerWidth,
     
    });
   
    navigate("/video-player", { state: { item: video?.unique_id } });
  };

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
    //     // Get the position of the video element relative to the container
    //     const videoPosition = videoElement.offsetTop;
    //     const containerHeight = container.clientHeight;
    //     const targetScroll =
    //       videoPosition - containerHeight / 2 + videoElement.clientHeight / 2;

    //     // Smooth scrolling function
    //     const scrollSmoothly = (currentPosition, targetPosition) => {
    //       const distance = targetPosition - currentPosition;
    //       const step = distance / 10; // Adjust the step for smoothness

    //       const animateScroll = () => {
    //         const newPosition = currentPosition + step;
    //         if (Math.abs(newPosition - targetPosition) < Math.abs(step)) {
    //           container.scrollTop = targetPosition;
    //         } else {
    //           container.scrollTop = newPosition;
    //           requestAnimationFrame(animateScroll);
    //         }
    //       };
    //       requestAnimationFrame(animateScroll);
    //     };

    //     // Start smooth scroll to the target position
    //     scrollSmoothly(container.scrollTop, targetScroll);
    //   }
    // }
  };

  const videoMouseOverGenre = (index) => {
    setPrimaryMenu("Category");
    setFocusedVideoIndex(index);
    setSelectedCategory(genres[index]?.unique_id);

    // const container = containerRef.current;
    // const totalGenres = genres.length;

    // if (container && index < totalGenres) {
    //   const genreElement = container.children[index];

    //   if (genreElement) {
    //     const genrePosition = genreElement.offsetLeft;
    //     const containerWidth = container.clientWidth;
    //     const targetScroll =
    //       genrePosition - containerWidth / 2 + genreElement.clientWidth / 2;

    //     const scrollSmoothly = (currentPosition, targetPosition) => {
    //       const distance = targetPosition - currentPosition;
    //       const step = distance / 10;

    //       const animateScroll = () => {
    //         const newPosition = currentPosition + step;
    //         if (Math.abs(newPosition - targetPosition) < Math.abs(step)) {
    //           container.scrollLeft = targetPosition;
    //         } else {
    //           container.scrollLeft = newPosition;
    //           requestAnimationFrame(animateScroll);
    //         }
    //       };
    //       requestAnimationFrame(animateScroll);
    //     };

    //     scrollSmoothly(container.scrollLeft, targetScroll);
    //   }
    // }
  };
  console.log("primary menu ....", primaryMenu);
  return (
    // <div>
    //   <div
    //     style={{
    //       position: "sticky",
    //       top: "5px",
    //       zIndex: 10,
    //       width: "100%",
    //     }}
    //   >
    //     {/* <Header isFocused={primaryMenu === "Header"} /> */}

    //     <SearchInput
    //       inputRef={searchInputRef}
    //       isFocused={primaryMenu === "Search"}
    //       onSubmit={handleSubmit}
    //       onClick={() => {
    //         setPrimaryMenu("Search");
    //       }}
    //     />

    //     <h2 style={{ marginLeft: "7rem" }}>Creators {genres.length}</h2>
    //     <div
    //       ref={containerRef}
    //       style={{
    //         display: "flex",
    //         overflowX: "auto",
    //         // padding: "20px",
    //         marginLeft: "1rem",
    //         whiteSpace: "nowrap",
    //         gap: "0",
    //       }}
    //     >
    //       {genres.map((genre, index) => (
    //         <CreatorCard
    //           key={`${index}+${genre.id}`}
    //           video={genre}
    //           isFocused={selectedCategory === genre.nickname}
    //           onClick={() => {
    //             setSelectedCategory(genre.nickname);
    //             getEpisodes(genre);
    //           }}
    //         />
    //       ))}
    //     </div>
    //     <SideDrawer
    //       isVisible={isDrawerVisible}
    //       onClose={handleCloseDrawer}
    //       items={["Item 1", "Item 2", "Item 3"]}
    //       onMouseEnter={handleMouseEnter}
    //       onMouseLeave={handleMouseLeave}
    //     />
    //     <h3 style={{ marginLeft: "7rem" }}>Search Results {videos.length}</h3>
    //   </div>

    //   <div
    //     ref={scrollRefVideos}
    //     style={{
    //       display: "flex",
    //       flexWrap: "wrap",
    //       justifyContent: "center",
    //       overflowY: "scroll",
    //       padding: "10px",
    //       marginTop: "10px",
    //       height: "calc(100vh - 550px)",
    //     }}
    //   >
    //     {videos.map((video, index) => (
    //       <PlaylistCard
    //         key={`${index}+${video.unique_id}`}
    //         isFocused={focusedVideoIndex === index}
    //         video={video}
    //         onClick={() => {
    //           gotoVideoPlayer(video.unique_id);
    //         }}
    //       />
    //     ))}
    //   </div>
    // </div>
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      {/* Top Section */}
      <div style={{ height: "40vh" }}>
        <div
          style={{
            padding: "10px",
            zIndex: 10,
            width: "90vw",
          }}
        >
          <div style={{ marginLeft: "3rem" }}>
            <SearchInput
              inputRef={searchInputRef}
              isFocused={primaryMenu === "Search"}
              onSubmit={handleSubmit}
              primaryMenu={primaryMenu}
              onClick={() => {
                setPrimaryMenu("Search");
              }}
            />
          </div>
          {/* <SideDrawer
            isVisible={isDrawerVisible}
            onClose={handleCloseDrawer}
            items={["Item 1", "Item 2", "Item 3"]}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          /> */}
          <h2 style={{ marginLeft: "7rem" }}>Creators {genres.length}</h2>
          <div
            ref={containerRef}
            style={{
              display: "flex",
              flexDirection: "row",
              overflow: "hidden",
              marginLeft: "4rem",
              gap: "1rem", // Adds space between items
              height: "auto", // Automatically adjusts height based on content
            }}
          >
            {genres.map((genre, index) => (
              <CreatorCard
                key={`${index}+${genre.id}`}
                video={genre}
                primaryMenu={primaryMenu}
                onMouseOver={() => videoMouseOverGenre(index)}
                isFocused={selectedCategory === genre.unique_id}
                onClick={() => {
                  setSelectedCategory(genre.unique_id);
                  getEpisodes(genre);
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <h2 style={{ marginLeft: "7rem", position: "relative", top: "2rem" }}>
        Search Results {videos.length}
      </h2>
      {/* Video Section */}
      <div
        ref={scrollRefVideos}
        style={{
          flex: 1, // This will take up the remaining height
          overflowY: "auto",
          padding: "10px",
          marginTop: "10px",
          height: "50vh",
          marginLeft: "4rem",
        }}
      >
        {videos.map((video, index) => (
          <PlaylistCard
            key={`${index}+${video.unique_id}`}
            isFocused={focusedVideoIndex === index}
            onMouseOver={() => videoMouseOver(index)}
            video={video}
            onClick={() => {
              gotoVideoPlayer(video);
            }}
            primaryMenu={primaryMenu}
          />
        ))}
      </div>
    </div>
  );
};

export default Search;

// import React, { useEffect, useState, useRef, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import Row from "./Row";
// import Header from "../../components/Header";
// import { keyEvents, getKeyEvent } from "../../../utils/keyEvents";
// import SearchInput from "../../components/SearchInput";
// import SideDrawer from "../../components/SideDrawer";
// import useStateRef from "react-usestateref";

// const OFFSET = 30;

// function Search() {
//   const CARD_WIDTH = window.innerWidth / 5;
//   const CARD_HEIGHT = CARD_WIDTH * 0.93;
//   const SCROLL_THRESHOLD = 0.8;
//   const inputRef = useRef();
//   const navigate = useNavigate();
//   const [focusedItemIndex, setFocusedItemIndex, focusedItemIndexRef] =
//     useStateRef(-1);
//   const [activeIndex, setActiveIndex, activeIndexRef] = useStateRef(0);
//   const [searchData, setSearchData, searchDataRef] = useStateRef([]);
//   const [creators, setCreators, creatorsRef] = useStateRef([]);
//   const [videos, setVideos, videosRef] = useStateRef([]);
//   const [primaryMenu, setPrimaryMenu] = useState("Search");
//   const [isDrawerVisible, setIsDrawerVisible] = useState(false);
//   const [searchLoading, setSearchloading] = useState(false);
//   const [searchKeyword, setSearchKeyword] = useState("");
//   const scrollRefItems = useRef();

//   const getSearchData = () => {
//     const searchDataFromStore = window.offtvDataStore["search"]?.data;
//     setSearchData(searchDataFromStore || []);
//   };

//   useEffect(() => {
//     getSearchData();
//   }, [searchLoading]);

//   useEffect(() => {
//     const handleKeyDown = (e) => {
//       const action = getKeyEvent(e);

//       if (primaryMenu === "Search") {
//         handleSearchKeyDown(action);
//       } else if (primaryMenu === "Header") {
//         handleHeaderKeyDown(action);
//       }

//       handleScrollToFocusedItem();
//     };

//     document.addEventListener("keydown", handleKeyDown);
//     return () => {
//       document.removeEventListener("keydown", handleKeyDown);
//     };
//   }, [primaryMenu, focusedItemIndex, searchData, activeIndex]);

//   const handleScrollToFocusedItem = () => {
//     const container = scrollRefItems.current;
//     const itemElement = container?.children[focusedItemIndex];
//     if (itemElement) {
//       const containerHeight = container.clientHeight;
//       const itemTop = itemElement.offsetTop;
//       const itemBottom = itemTop + itemElement.clientHeight;
//       const scrollTop = container.scrollTop;
//       const scrollBottom = scrollTop + containerHeight;
//       const threshold = containerHeight * SCROLL_THRESHOLD;

//       if (
//         itemTop < scrollTop + threshold ||
//         itemBottom > scrollBottom - threshold
//       ) {
//         container.scrollTo({
//           top: itemTop - containerHeight * 0.5 + itemElement.clientHeight * 0.5,
//           behavior: "smooth",
//         });
//       }
//     }
//   };

//   const handleSearchKeyDown = (action) => {
//     const activeIndex = activeIndexRef.current;
//     const focusedItemIndex = focusedItemIndexRef.current;
//     const searchData = searchDataRef.current;

//     if (action === keyEvents.ArrowUp) {
//       if (focusedItemIndex === 0) {
//         inputRef.current?.focus();
//         setFocusedItemIndex(-1);
//       } else if (focusedItemIndex > 0) {
//         setFocusedItemIndex(focusedItemIndex - 1);
//       } else if (
//         focusedItemIndex === -1 &&
//         inputRef.current === document.activeElement
//       ) {
//         setPrimaryMenu("Header");
//       }
//     } else if (action === keyEvents.ArrowDown) {
//       if (focusedItemIndex === -1) {
//         setFocusedItemIndex(0);
//       } else if (focusedItemIndex < searchData.length - 1) {
//         setFocusedItemIndex(focusedItemIndex + 1);
//       }
//     } else if (action === keyEvents.ArrowLeft && activeIndex === 0) {
//       setIsDrawerVisible(true);
//       setPrimaryMenu("SideDrawer");
//     } else if (action === keyEvents.ArrowLeft && activeIndex > 0) {
//       setActiveIndex(activeIndexRef.current - 1);
//     } else if (action === keyEvents.ArrowRight && activeIndex >= 0) {
//       if (activeIndex >= searchData?.[focusedItemIndex]?.hits?.length - 1) {
//         setActiveIndex(0);
//       }
//       setActiveIndex(activeIndexRef.current + 1);
//     } else if (action === keyEvents.Enter) {
//       if (focusedItemIndex >= 0) {
//         const selectedRow = searchData[focusedItemIndex];

//         console.log("Selected row:", selectedRow);

//         const selectedItem = selectedRow?.hits?.[activeIndex];
//         console.log("Selected item:", selectedItem);

//         getEpisodes(selectedItem);
//       } else if (inputRef.current === document.activeElement) {
//         // onSubmit();
//       }
//     }
//   };

//   const handleHeaderKeyDown = (action) => {
//     if (action === keyEvents.ArrowDown) {
//       setPrimaryMenu("Search");
//     } else if (action === keyEvents.Enter) {
//       navigate(-1);
//     }
//   };

//   const handleCloseDrawer = () => {
//     setIsDrawerVisible(false);
//     setPrimaryMenu("Search");
//   };

//   const handleDrawerSelect = (index) => {
//     console.log("Drawer item selected:", index);
//     handleCloseDrawer();
//   };

//   const handleMouseEnter = () => {
//     setIsDrawerVisible(true);
//   };

//   const handleMouseLeave = () => {
//     setIsDrawerVisible(false);
//   };
//   const getEpisodes = (playlist) => {
//     navigate("/episodes", {
//       state: { playlist: playlist },
//     });
//   };

//   const search = useCallback(async () => {
//     try {
//       if (!searchKeyword) {
//         return;
//       }
//       if (!window.offtvDataStore) {
//         window.offtvDataStore = {};
//       }
//       setSearchloading(true);
//       const cacheKey = "search";
//       const cacheDuration = 10 * 60 * 1000;

//       const apiUrl = `https://search.of.tv/v0/all?limit=10&offset=0&q=${searchKeyword}`;
//       const response = await fetch(apiUrl);

//       if (!response.ok) {
//         throw new Error(
//           ` Failed to fetch search videos: ${response.statusText}`
//         );
//       }
//       const data = await response.json();

//       const searchVideos = [...data.results];

//       [searchVideos[0], searchVideos[1]] = [searchVideos[1], searchVideos[0]];

//       console.log("All search videos ....", searchVideos);
//       const cacheExpiry = Date.now() + cacheDuration;
//       window.offtvDataStore[cacheKey] = {
//         data: searchVideos,
//         expiry: cacheExpiry,
//         storedAt: new Date().toISOString(),
//       };

//       console.log(`Data for key "${cacheKey}" cached in window.offtvDataStore`);
//     } catch (error) {
//       console.error("Error fetching creators:", error.message);
//     } finally {
//       setSearchloading(false);
//     }
//   });

//   useEffect(() => {
//     search();
//   }, [searchKeyword]);

//   const handleSubmit = async (value) => {
//     setSearchKeyword(value);

//     console.log("submitted text", value);
//   };

//   console.log("search loading status..", searchLoading);
//   return (
//     <div>
//       <Header isFocused={primaryMenu === "Header"} heading="Search" />
//       <SearchInput
//         inputRef={inputRef}
//         isFocused={primaryMenu === "Search" && focusedItemIndex === -1}
//         onSubmit={handleSubmit}
//       />
//       <SideDrawer
//         isVisible={isDrawerVisible}
//         onClose={handleCloseDrawer}
//         items={["Item 1", "Item 2", "Item 3"]}
//         onSelect={handleDrawerSelect}
//         onMouseEnter={handleMouseEnter}
//         onMouseLeave={handleMouseLeave}
//       />
//       <div
//         ref={scrollRefItems}
//         style={{ maxHeight: "80vh", overflowY: "auto" }}
//       >
//         {searchData.map((item, index) => (
//           <Row
//             key={item.id}
//             heading={item.indexUid}
//             data={item.hits}
//             isFocused={focusedItemIndex === index}
//             activeIndex={activeIndex}
//             setActiveIndex={setActiveIndex}
//             primaryMenu={primaryMenu}
//           />
//         ))}
//       </div>
//     </div>
//   );
// }

// export default Search;
