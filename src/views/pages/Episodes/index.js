import React, { useEffect, useState, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import VideoCard from "../../components/VideoCard";
import VideoActionPopup from "../../components/VideoActionPopup";
import { getKeyEvent, keyEvents } from "../../../utils/keyEvents";
// import Header from "../../components/Header";

import { BASE_API_URL } from "../../../utils/apiUrls";
import Detail from "./Detail";
import { sendAnalyticsEvent } from "../../../utils/analytics";
function Episodes() {
  const location = useLocation();
  const navigate = useNavigate();
  const { playlist } = location?.state || {};
  const [episodes, setEpisodes] = useState([]);
  const [focusedVideo, setFocusedVideo] = useState();
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [isPopupFocused, setIsPopupFocused] = useState(false);
  const [isDetailFocused, setIsDetailFocused] = useState(false);
  const [popupIndex, setPopupIndex] = useState(null);
  const [primaryMenu, setPrimaryMenu] = useState("Videos");
  const [title, setTitle] = useState("");
  const [focusedVideoIndex, setFocusedVideoIndex] = useState(0);
  
  // const CARD_WIDTH = window.innerWidth / 5;
  // const CARD_HEIGHT = CARD_WIDTH * 0.93;
  // const SCROLL_THRESHOLD = 0.8;

  const lastFocusRef = useRef("Videos");
  const scrollRefVideos = useRef(null);

  const {
    oftv_handle,

    channel_description,
  } = playlist.creator || playlist;

  const videoMouseOver = (index) => {
    if (primaryMenu !== "Popup") {
      setPrimaryMenu("Videos");
      setFocusedVideoIndex(index);
    }
  };

  useEffect(() => {
    const handleVideos = (action) => {
      if (action === keyEvents.Back) {
        navigate(-1);
      } else if (action === keyEvents.ArrowLeft) {
        // Move focus to the previous card
        if (focusedVideoIndex > 0) {
          setFocusedVideoIndex(focusedVideoIndex - 1);
          setFocusedVideo(episodes[focusedVideoIndex - 1]);
        }
      } else if (action === keyEvents.ArrowRight) {
        // Move focus to the next card
        if (focusedVideoIndex < episodes?.length - 1) {
          setFocusedVideoIndex(focusedVideoIndex + 1);
          setFocusedVideo(episodes[focusedVideoIndex + 1]);
        }
      } 
      // else if (action === keyEvents.ArrowDown) {
      
      //   // const nextRowStart = focusedVideoIndex + 4;
      //   // if (nextRowStart < episodes?.length) {
      //   //   setFocusedVideoIndex(nextRowStart);
      //   //   setFocusedVideo(episodes[nextRowStart]);
      //   // }
      // } 
      else if (action === keyEvents.ArrowUp) {
       
       setPrimaryMenu("Description");
        // const prevRowStart = focusedVideoIndex - 4;
        // if (prevRowStart >= 0) {
        //   setFocusedVideoIndex(prevRowStart);
        //   setFocusedVideo(episodes[prevRowStart]);
        // }
      } else if (action === keyEvents.Enter) {
        // setPrimaryMenu("Popup");
        // setIsPopupFocused(true);
        // setSelectedEpisode(episodes[focusedVideoIndex]);

        sendAnalyticsEvent("page_views", {
          app: "LGTV",
          captured_at: new Date().toISOString(),
          location: `/v/${episodes[focusedVideoIndex]?.unique_id}`,
          page_type:"VIDEO",
          referer: "",
          screen_height: window.innerHeight,
          screen_width: window.innerWidth,
        });
        navigate("/video-player", {
          state: { item: episodes[focusedVideoIndex]?.unique_id ,from:"episodes", playlist: playlist},
        });
      }
    };

    const handlePopup = (action) => {
      setPopupIndex(0);
      if (action === keyEvents.Back) {
        setPrimaryMenu(lastFocusRef.current);
      }
      //  else if (action === keyEvents.ArrowDown) {
      //   if (popupIndex < 1) {
      //     setPopupIndex(popupIndex + 1);
      //   }
      // }
      // else if (action === keyEvents.ArrowUp) {
      //   if (popupIndex > 0) {
      //     setPopupIndex(popupIndex - 1);
      //   }
      // }
      else if (action === keyEvents.Enter) {
        if (popupIndex === 0) {
          navigate("/video-player", {
            state: { item: selectedEpisode?.unique_id },
          });
        } else {
          console.log("Toggle favorite for", selectedEpisode);
          handlePopupClose();
        }
      }
    };
    const handleDescription = (action) => {

      if (action === keyEvents.Back&&isDetailFocused) {
       setIsDetailFocused(false);
      }else if(action===keyEvents.Back&&!isDetailFocused){
        navigate(-1);
      }else if (action === keyEvents.ArrowDown) {
        setPrimaryMenu("Videos");
     
      }else if (action === keyEvents.Enter) {
       console.log("Enter key pressed in Description");
       setIsDetailFocused(true);
     
      }

    }
    const keyEventListener = (e) => {
      const keyEvent = getKeyEvent(e);

      if (primaryMenu === "Videos") {
        handleVideos(keyEvent);
      } else if(primaryMenu==="Description"){
        handleDescription(keyEvent);
      }else if (primaryMenu === "Popup") {
        handlePopup(keyEvent);
      } else if (primaryMenu === "Header") {
        if (keyEvent === keyEvents.Enter) {
          navigate(-1);
        } else if (keyEvent === keyEvents.ArrowDown) {
          setPrimaryMenu("Videos"); // Focus should return to Videos when pressing Down
        }
      }
    };

    document.addEventListener("keydown", keyEventListener);

    return () => document.removeEventListener("keydown", keyEventListener);
  }, [
    focusedVideoIndex,
    primaryMenu,
    popupIndex,
    episodes,
    navigate,
    selectedEpisode,
    isDetailFocused
    
  ]);

  const fetchEpisodes = useCallback(async () => {
    try {
      // Guard clause to return early if conditions aren't met
      if (!oftv_handle) {
        console.log("Oftv handle is missing.");
        return;
      }

      const apiUrl = `${BASE_API_URL}/pages/creators/${oftv_handle}`;
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(`Failed to fetch playlists: ${response.statusText}`);
      }

      const data = await response.json();
      const episodes = data?.data?.creator_playlist?.items;
      setTitle(data?.data?.creator?.seo_title);
      // console.log("Episodes data:", episodes[focusedVideoIndex]);
      setFocusedVideo(episodes[focusedVideoIndex]);
      if (episodes) {
        setEpisodes(episodes);
      } else {
        console.log("No episodes found.");
      }
    } catch (error) {
      console.error("Error fetching episodes:", error);
    }
  }, [oftv_handle, focusedVideoIndex]);

  useEffect(() => {
  sendAnalyticsEvent("page_views", {
      app: "LGTV",
      captured_at: new Date().toISOString(),
      location: `/c/${oftv_handle}`,
      page_type:"CREATOR",
      referer: "",
      screen_height: window.innerHeight,
      screen_width: window.innerWidth,
      // user_agent:"//OFTV 3.0.3",
    });
   


    fetchEpisodes();
  }, [fetchEpisodes]);

  const handlePlay = (episode, index) => {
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
      state: { item: episode?.unique_id ,from:"episodes", playlist: playlist },
    });
  };

  const handlePopupClose = () => {
    setIsPopupFocused(false);
    setSelectedEpisode(null);
    setPopupIndex(null);
  };

  useEffect(() => {
    // Ensure the focused card is visible after updating focusedVideoIndex
    if (scrollRefVideos.current) {
      const container = scrollRefVideos.current;
      setTimeout(() => {
        const videoElement = container?.children[focusedVideoIndex];
        if (videoElement) {
          videoElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
            inline: "center",
          });
        }
      }, 100);
    }
  }, [focusedVideoIndex]);

  if (!playlist) {
    return (
      <div>No playlist data found. Please navigate from a valid playlist.</div>
    );
  }
  console.log(focusedVideo);
  return (
    <div style={{
      position: "relative",
      height: "100vh",
      overflow: "hidden",
    }}>
      {/* Background Image with Gradient Overlay */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `linear-gradient(to left, rgba(0,0,0,0.2) 0%, rgba(0, 0, 0, 0.88) 130%), 
                           url(${focusedVideo?.thumbnail[1080] || focusedVideo?.creator?.featured_image[1080]})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          zIndex: 1,
        }}
      />
      
      {/* Content */}
      <div style={{
        position: "relative",
    
        zIndex: 2,
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}>
        {/* Video Info Section */}
        <div 
        onMouseOver={() => {
          setPrimaryMenu("Description");
        
        }}
        onClick={() => {
          setPrimaryMenu("Description");
          setIsDetailFocused(true);
        }}
        style={{
          flex: 1,
          // padding: "40px",
          paddingLeft:"4rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          color: "#fff",
             backgroundImage: `linear-gradient(to left, rgba(0,0,0,0.2) 0%, rgba(0, 0, 0, 0.93) 130%)`, 
        }}
        >
          <h1 style={{
            fontSize: "2rem",
            marginBottom: "1rem",
            textShadow: "0 2px 4px rgba(0,0,0,0.5)",
            display: "flex",
            flexDirection: "column",
          }}>
            {focusedVideo?.title }
            <span style={{
            fontSize: "1.5rem",
            marginBottom: "0.2rem",
            textShadow: "0 2px 4px rgba(0,0,0,0.5)",
          }}>{title}</span>
          </h1>
          
          <p style={{
            fontSize: "1.2rem",
            lineHeight: "1.5",
            maxWidth: "50%",
            textShadow: "0 1px 2px rgba(0,0,0,0.5)",
            border: primaryMenu==="Description"?"2px solid #fff":"none",
            borderRadius: "5px",
            
          }}>
            {focusedVideo?.description || channel_description || "No description available"}
          </p>
        </div>
        
        {/* Episodes Slider */}
        <div style={{
          padding: "0 2rem 2rem",
          backgroundColor: "rgba(0,0,0,0.7)",
        }}>
          <h2 style={{
            color: "#fff",
            marginBottom: "1rem",
            fontSize: "1.5rem",
            paddingLeft: "3rem",
          }}>
            {title}
          </h2>
          <div
            ref={scrollRefVideos}
            style={{
              display: "flex",
              gap: "20px",
              overflowX: "auto",
              overflowY: "hidden",
              flexWrap: "nowrap",
              padding: "10px 0",
              paddingLeft: "3rem",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              scrollBehavior: "smooth",
              "::-webkit-scrollbar": {
                display: "none",
              },
            }}
          >
            {episodes?.length > 0 ? (
              episodes.map((episode, index) => (
                <div
                  key={episode?.unique_id}
                  style={{
                    outline: "none",
                    flex: "0 0 auto",
                    transform: focusedVideoIndex === index ? "scale(1.05)" : "scale(1)",
                    transition: "transform 0.2s ease",
                  }}
                >
                  <VideoCard
                    video={episode}
                    primaryMenu={primaryMenu}
                    isFocused={focusedVideoIndex === index}
                    onMouseOver={() => videoMouseOver(index)}
                    onClick={() => handlePlay(episode, index)}
                    width="200px"
                    height="120px"
                  />
                </div>
              ))
            ) : (
              <p style={{ color: "#fff" }}>No episodes available</p>
            )}
          </div>
        </div>
      </div>
           {isDetailFocused&&<Detail  focusedVideo={focusedVideo}/>}
      {isPopupFocused && selectedEpisode && (
        <VideoActionPopup
          popupIndex={popupIndex}
          setPopupIndex={setPopupIndex}
          playVideo={() => {
            navigate("/video-player", {
              state: { item: selectedEpisode?.unique_id , from:"episodes", playlist:playlist},
            });
          }}
          toggleFavorite={() => {
            console.log("Toggle favorite for", selectedEpisode);
            handlePopupClose();
          }}
          onClose={handlePopupClose}
        />
      )}
    </div>
  );
}

export default Episodes;
