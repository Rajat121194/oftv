/* eslint-disable react-hooks/exhaustive-deps */
import React, { useCallback, useEffect, useRef, useState } from "react";
// import Header from "../../components/Header";
import { useNavigate } from "react-router-dom";
import useStateRef from "react-usestateref";

import { getKeyEvent, keyEvents } from "../../../utils/keyEvents";

import Row from "./Row";
// import SideDrawer from "../../components/SideDrawer";
import { useDrawer } from "../../../context/DrawerContext";
import Slider from "./Slider";
import { sendAnalyticsEvent } from "../../../utils/analytics";
import { BASE_API_URL, SEARCH_API_URL } from "../../../utils/apiUrls";
const OFFSET = 30;

function Oftv() {
  // const CARD_WIDTH = window.innerWidth / 5;
  // const CARD_HEIGHT = CARD_WIDTH * 0.93;
  // const SCROLL_THRESHOLD = 0.8;
  const [videosLoading, setVideosLoading, videosLoadingRef] =
    useStateRef(false);
  const [activeIndex, setActiveIndex, activeIndexRef] = useStateRef(0);
  const [focusedItemIndex, setFocusedItemIndex, focusedItemIndexRef] =
    useStateRef(0);
  const [activeRowIndex, setActiveRowIndex, activeRowIndexRef] = useStateRef(0);
  const [videos, setVideos, videosRef] = useStateRef([]);
  const [sliderList, setSliderList, sliderListRef] = useStateRef([]);
  const [primaryMenu, setPrimaryMenu] = useState("Slider");
  const [selectedEpisode, setSelectedEpisode] = useState();
  const [popupIndex, setPopupIndex, popupIndexRef] = useStateRef(0);
  const [activeSlideIndex, setActiveSlideIndex, activeSlideIndexRef] =
    useStateRef(0);
  const navigate = useNavigate();

  const scrollRefItems = useRef();
  const {  setIsDrawerVisible } = useDrawer();
  // Add startRangeRef and endRangeRef for pagination
  const startRangeRef = useRef(0);
  const endRangeRef = useRef(OFFSET);

  const getVideos = useCallback(async () => {
    try {
      setVideosLoading(true);
      if (!window.offtvDataStore) {
        window.offtvDataStore = {};
      }
      const cacheKey = "home_videos";
      const cacheDuration = 10 * 60 * 1000;

      const cachedData = window.offtvDataStore[cacheKey]?.data;
      const cachedHeroList = window.offtvDataStore[cacheKey]?.heroSlider;
      const cacheExpiryTime = window.offtvDataStore[cacheKey]?.expiry;

      if (
        cachedData &&
        cacheExpiryTime &&
        Date.now() < cacheExpiryTime &&
        cachedHeroList
      ) {
        console.log(
          `Using cached data for key "${cacheKey}" from window.offtvDataStore:`,
          cachedData
        );
        setVideos(cachedData);
        setSliderList(cachedHeroList);
        setVideosLoading(false);
        return;
      }

      const apiUrl = `${BASE_API_URL}/pages/home?start=${startRangeRef.current}&end=${endRangeRef.current}`;
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(`Failed to fetch videos: ${response.statusText}`);
      }

      const data = await response.json();
      const heroSlider = data?.data?.hero_slider;
      const allData = data?.data?.swimlanes;

      console.log("AllData:", allData);

      if (!Array.isArray(allData)) {
        console.error(
          "Expected swimlanes to be an array but received:",
          allData
        );
        return;
      }

      const playlists = allData.filter((obj) => {
        if (obj?.playlist_id) return true;
        if (Array.isArray(obj?.items)) {
          return obj.items.some((item) => item?.playlist_id);
        }
        return false;
      });

      console.log("Filtered playlists:", playlists);

      const augmentedPlaylists = [...allData];

      console.log("Final Augmented AllData:", augmentedPlaylists);

      setVideos(augmentedPlaylists);
      setSliderList(heroSlider);
      const cacheExpiry = Date.now() + cacheDuration;
      window.offtvDataStore[cacheKey] = {
        data: augmentedPlaylists,
        heroList: heroSlider,
        expiry: cacheExpiry,
        storedAt: new Date().toISOString(),
      };

      console.log(`Data for key "${cacheKey}" cached in window.offtvDataStore`);
    } catch (error) {
      console.error("Error fetching getVideos:", error.message);
    } finally {
      setVideosLoading(false);
    }
  }, []);

  const getCreators = useCallback(async () => {
    try {
      if (!window.offtvDataStore) {
        window.offtvDataStore = {};
      }

      const cacheKey = "creators";
      const cacheDuration = 10 * 60 * 1000;
      const cachedData = window.offtvDataStore[cacheKey]?.data;
      const cacheExpiryTime = window.offtvDataStore[cacheKey]?.expiry;

      //validate cache expiry
      if (cachedData && cacheExpiryTime && Date.now() < cacheExpiryTime) {
        console.log(
          `Using cached data for key "${cacheKey}" from window.offtvDataStore:`,
          cachedData
        );
        return cachedData;
      }

      const apiUrl = `${BASE_API_URL}/pages/creators`;
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(` Failed to fetch videos: ${response.statusText}`);
      }
      const data = await response.json();
      const allCreators = data.data;
      console.log("All creators ....", allCreators);

      const cacheExpiry = Date.now() + cacheDuration;
      window.offtvDataStore[cacheKey] = {
        data: allCreators,
        expiry: cacheExpiry,
        storedAt: new Date().toISOString(),
      };

      console.log(`Data for key "${cacheKey}" cached in window.offtvDataStore`);
    } catch (error) {
      console.error("Error fetching creators:", error.message);
    }
  }, []);

  const searchData = useCallback(async () => {
    try {
      if (!window.offtvDataStore) {
        window.offtvDataStore = {};
      }

      const cacheKey = "search";
      const cacheDuration = 10 * 60 * 1000;
      const cachedData = window.offtvDataStore[cacheKey]?.data;
      const cacheExpiryTime = window.offtvDataStore[cacheKey]?.expiry;

      //validate cache expiry
      if (cachedData && cacheExpiryTime && Date.now() < cacheExpiryTime) {
        console.log(
          `Using cached data for key "${cacheKey}" from window.offtvDataStore:`,
          cachedData
        );
        return cachedData;
      }

      const apiUrl = `${SEARCH_API_URL}/all?limit=50&offset=0&`;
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
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
  
    const runAll = async () => {
      if (isMounted) {
        await getVideos();
        await getCreators();
        await searchData();
      }
    };
  
    runAll();
  
    return () => {
      isMounted = false;
    };
  }, [getVideos]);
  

  const handleSearchKeyDown = (action) => {
    const activeIndex = activeIndexRef.current;
    const focusedItemIndex = focusedItemIndexRef.current;
    // const activeRowIndex = activeRowIndexRef.current;

    if (action === keyEvents.ArrowUp) {
      // Move up if we're not at the top of the list
      if (focusedItemIndex <= 0) {
        setPrimaryMenu("Slider");
        setActiveSlideIndex(0);
        const event = new KeyboardEvent("keydown", {
          key: "ArrowUp",
          code: "ArrowUp",
          keyCode: 38,
          bubbles: true,
        });
        document.dispatchEvent(event);
      }
      if (focusedItemIndex > 0) {
        setFocusedItemIndex(focusedItemIndex - 1);
      }
    } else if (action === keyEvents.ArrowDown) {
      // Move down if we're not at the bottom of the list
      if (focusedItemIndex === 0) {
        setFocusedItemIndex(focusedItemIndex + 1);
        setActiveIndex(0);
      } else if (focusedItemIndex < videos?.length - 1) {
        setFocusedItemIndex(focusedItemIndex + 1);
        setActiveIndex(0);
      }
    } else if (action === keyEvents.ArrowLeft) {
      // If on the first item in a row, open the side drawer
      if (activeIndex === 0) {
        // setPrimaryMenu("SideDrawer");
        setIsDrawerVisible(true);
      }

      // Move to the previous item in the row (if possible)
      if (activeIndex > 0) {
        setActiveIndex(activeIndex - 1);
      }
    } else if (action === keyEvents.ArrowRight) {
      // Move to the next item in the row (if possible)
      if (activeIndex < videos?.[focusedItemIndex]?.items?.length - 1) {
        setActiveIndex(activeIndex + 1);
      } else if (
        activeIndex ===
        videos?.[focusedItemIndex]?.items?.length - 1
      ) {
        // Wrap to the first item in the row
        setActiveIndex(0);
      }
    } else if (action === keyEvents.Enter) {
      // Handle selection when Enter is pressed
      const selectedItem = videos?.[focusedItemIndex]?.items?.[activeIndex];
      if (selectedItem) {
        console.log("Selected item:", selectedItem);
        handlePlayEpisode(selectedItem);
      }
    } else if (action === keyEvents.Back) {
      window.close();
    }
  };
  console.log("focus index ", focusedItemIndex);
  console.log("focus primaryMenu ", primaryMenu);
  console.log("activeSlideindex", activeSlideIndex);
  // const handleScrollToFocusedItem = () => {
  //   const container = scrollRefItems.current;
  //   const rowElement = container?.children[focusedItemIndex];
  //   const itemElement = rowElement?.children[activeIndex];
  //   if (itemElement) {
  //     const containerHeight = container.clientHeight;
  //     const itemTop = itemElement.offsetTop;
  //     const itemBottom = itemTop + itemElement.clientHeight;
  //     const scrollTop = container.scrollTop;
  //     const scrollBottom = scrollTop + containerHeight;
  //     const threshold = containerHeight * SCROLL_THRESHOLD;
  //     if (
  //       itemTop < scrollTop + threshold ||
  //       itemBottom > scrollBottom - threshold
  //     ) {
  //       container.scrollTo({
  //         top: itemTop - containerHeight * 0.5 + itemElement.clientHeight * 0.5,
  //         behavior: "smooth",
  //       });
  //     }
  //   }
  // };

  const handleHeaderKeyDown = (action) => {
    if (action === keyEvents.ArrowDown) {
      setPrimaryMenu("Search");
    } else if (action === keyEvents.Enter) {
      navigate(-1);
    }
  };

  const handlePopupKeyDown = (action) => {
    if (action === keyEvents.ArrowDown) {
      setPopupIndex((prevIndex) => Math.min(prevIndex + 1, videos?.length - 1));
    } else if (action === keyEvents.ArrowUp) {
      setPopupIndex((prevIndex) => Math.max(prevIndex - 1, 0));
    } else if (action === keyEvents.Enter) {
      console.log("handle play popup", selectedEpisode);
      navigate("/video-player", {
        state: { item: selectedEpisode?.unique_id },
      });
    }
  };
  // const handleCloseDrawer = () => {
  //   setIsDrawerVisible(false);
  //   setPrimaryMenu("Videos");
  // };

  // useEffect(() => {
  //   const handleKeyDown = (e) => {
  //     const action = getKeyEvent(e);

  //     if (primaryMenu === "Videos") {
  //       handleSearchKeyDown(action);
  //     } else if (primaryMenu === "Header") {
  //       handleHeaderKeyDown(action);
  //     } else if (primaryMenu === "Popup") {
  //       handlePopupKeyDown(action);
  //     }

  //     handleScrollToFocusedItem();
  //   };

  //   document.addEventListener("keydown", handleKeyDown);
  //   return () => {
  //     document.removeEventListener("keydown", handleKeyDown);
  //   };
  // }, [primaryMenu, focusedItemIndex, activeIndex]);

  // const handlePlaybuttonKey = (action) => {
  // if (primaryMenu === "PlayButton") {
  //   if (action === keyEvents.ArrowRight) {
  //     setActiveSlideIndex(activeSlideIndexRef.current - 1);
  //   }
  //   if (action === keyEvents.ArrowLeft) {
  //     setPrimaryMenu("SideDrawer");
  //     setIsDrawerVisible(true);
  //   }
  //   if (action === keyEvents.Enter) {
  //     navigate("/video-player", {
  //       state: { item: sliderList[activeSlideIndex]?.unique_id },
  //     });
  //   }
  // }
  // };
  console.log("primary menu ...", primaryMenu);
  const handleSliderKeyDown = (action) => {
    if (action === keyEvents.ArrowLeft) {
      if (activeSlideIndex === 0) {
        // setPrimaryMenu("SideDrawer");
        setIsDrawerVisible(true);
      }
      setActiveSlideIndex(activeSlideIndexRef.current - 1);
    } else if (action === keyEvents.ArrowRight) {
      if (activeSlideIndex >= sliderList?.items?.length - 1) {
        setActiveSlideIndex(activeSlideIndexRef.current - 1);
      }
      setActiveSlideIndex(activeSlideIndexRef.current + 1);
    } else if (action === keyEvents.ArrowDown) {
      setPrimaryMenu("Videos");
      setActiveIndex(0);
      setFocusedItemIndex(0);
    } else if (action === keyEvents.Enter) {
      console.log("slider video ", sliderList?.items[activeSlideIndex])

      sendAnalyticsEvent("page_views", {
        app: "LGTV",
        captured_at: new Date().toISOString(),
        location: `/v/${sliderList?.items[activeSlideIndex]?.unique_id}`,
        page_type:"VIDEO",
        referer: "",
        screen_height: window.innerHeight,
        screen_width: window.innerWidth,
       
      });

      navigate("/video-player", {
        state: { item: sliderList?.items[activeSlideIndex]?.unique_id },
      });
    } else if (action === keyEvents.Back) {
      window.close();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const action = getKeyEvent(e);

      if (primaryMenu === "Videos") {
        handleSearchKeyDown(action);
      } else if (primaryMenu === "Header") {
        handleHeaderKeyDown(action);
      } else if (primaryMenu === "Popup") {
        handlePopupKeyDown(action);
      }

      // Call handleSliderKeyDown if slider is focused
      if (primaryMenu === "Slider") {
        handleSliderKeyDown(action);
        ensureSliderIsVisible();
      }

      // handleScrollToFocusedItem();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [primaryMenu, focusedItemIndex, activeIndex, activeSlideIndex]);

  const ensureSliderIsVisible = () => {
    const sliderContainer = document.querySelector(".slider-container");
    if (sliderContainer) {
      const rect = sliderContainer.getBoundingClientRect();
      const isVisible = rect.top >= 0 && rect.bottom <= window.innerHeight;
      if (!isVisible) {
        sliderContainer.scrollIntoView({
          block: "start",
        });
      }
    }
  };
  const handlePlayEpisode = (episode, index) => {
    console.log("episodeis .....", episode);

    if (episode && episode.playlist_id) {
      navigate("/episodes", { state: { playlist: episode } });
    } else {
      // console.log("Selected episode:", episode, index);
      // setSelectedEpisode(episode);
      // setPrimaryMenu("Popup");
      sendAnalyticsEvent("page_views", {
        app: "LGTV",
        captured_at: new Date().toISOString(),
        location: `/v/${episode?.unique_id}`,
        page_type:"VIDEO",
        referer: "",
        screen_height: window.innerHeight,
        screen_width: window.innerWidth,
       
      });
      navigate("/video-player", {
        state: { item: episode?.unique_id },
      });
    }
  };
  console.log("focused item ", focusedItemIndex);

  // const handleMouseEnter = () => {
  //   setIsDrawerVisible(true);
  // };

  // const handleMouseLeave = () => {
  //   setIsDrawerVisible(false);
  // };
  console.log("slider list is .....", sliderList);

  return (
    <div style={{ overflow: "hidden" }}>
      {/* <Header isFocused={primaryMenu === "Header"} heading="Home" /> */}
      <Slider
        slides={sliderList?.items}
        activeSlideIndex={activeSlideIndex}
        primaryMenu={primaryMenu}
      />
      {/* {primaryMenu === "Popup" && (
        <VideoActionPopup
          popupIndex={popupIndex}
          setPopupIndex={setPopupIndex}
          playVideo={() => {
            navigate("/video-player", {
              state: { item: selectedEpisode?.unique_id },
            });
          }}
          toggleFavorite={() => {
            toggleFavorite(selectedEpisode);
            setVideos(checkFavorites(videosRef.current));
            setPrimaryMenu("Videos");
          }}
          selectedEpisode={selectedEpisode}
        />
      )} */}
      {/* <SideDrawer
        isVisible={isDrawerVisible}
        onClose={handleCloseDrawer}
        items={["Item 1", "Item 2", "Item 3"]}
        // onSelect={handleDrawerSelect}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      /> */}
      <div
        ref={scrollRefItems}
        style={{ overflowY: "hidden", height: "70vh", marginTop: "2vh" }}
      >
        {videos?.map((videoRow, index) => (
          <Row
            key={index}
            heading={videoRow.label}
            data={videoRow.items}
            onPlayEpisode={handlePlayEpisode}
            isFocused={focusedItemIndex === index}
            activeIndex={activeIndex}
            setActiveIndex={setActiveIndex}
            primaryMenu={primaryMenu}
          />
        ))}
      </div>
    </div>
  );
}

export default Oftv;
