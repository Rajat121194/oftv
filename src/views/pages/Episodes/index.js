import React, { useEffect, useState, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import VideoCard from "../../components/VideoCard";
import VideoActionPopup from "../../components/VideoActionPopup";
import { getKeyEvent, keyEvents } from "../../../utils/keyEvents";
import Header from "../../components/Header";

function Episodes() {
  const location = useLocation();
  const navigate = useNavigate();
  const { playlist } = location?.state || {};
  const [episodes, setEpisodes] = useState([]);
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [isPopupFocused, setIsPopupFocused] = useState(false);
  const [popupIndex, setPopupIndex] = useState(null);
  const [primaryMenu, setPrimaryMenu] = useState("Videos");
  const [focusedVideoIndex, setFocusedVideoIndex] = useState(0);
  const CARD_WIDTH = window.innerWidth / 5;
  const CARD_HEIGHT = CARD_WIDTH * 0.93;
  const SCROLL_THRESHOLD = 0.8;

  const lastFocusRef = useRef("Videos");
  const scrollRefVideos = useRef(null); // Reference for the video container

  const {
    featured_image,
    profile_image,
    channel_name,
    oftv_handle,
    nickname,
    channel_description,
  } = playlist.creator || playlist;

  const videoMouseOver = (index) => {
    if (primaryMenu !== "Popup") {
      setPrimaryMenu("Videos");
      setFocusedVideoIndex(index);
    }
  };

  useEffect(() => {
    const handleBackButton = (action) => {
      if (action === "Enter") {
        navigate(-1);
      } else if (action === keyEvents.ArrowDown) {
        setPrimaryMenu("Search");
      }
    };

    const handleVideos = (action) => {
      if (action === keyEvents.Back) {
        navigate(-1);
      } else if (action === keyEvents.ArrowLeft) {
        // Move focus to the previous card
        if (focusedVideoIndex > 0) {
          setFocusedVideoIndex(focusedVideoIndex - 1);
        }
      } else if (action === keyEvents.ArrowRight) {
        // Move focus to the next card
        if (focusedVideoIndex < episodes?.length - 1) {
          setFocusedVideoIndex(focusedVideoIndex + 1);
        }
      } else if (action === keyEvents.ArrowDown) {
        const nextRowStart = focusedVideoIndex + 4;
        if (nextRowStart < episodes?.length) {
          setFocusedVideoIndex(nextRowStart);
        }
      } else if (action === keyEvents.ArrowUp) {
        const prevRowStart = focusedVideoIndex - 4;
        if (prevRowStart >= 0) {
          setFocusedVideoIndex(prevRowStart);
        }
      } else if (action === keyEvents.Enter) {
        // setPrimaryMenu("Popup");
        // setIsPopupFocused(true);
        // setSelectedEpisode(episodes[focusedVideoIndex]);
        navigate("/video-player", {
          state: { item: episodes[focusedVideoIndex]?.unique_id },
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

    const keyEventListener = (e) => {
      const keyEvent = getKeyEvent(e);

      if (primaryMenu === "Videos") {
        handleVideos(keyEvent);
      } else if (primaryMenu === "Popup") {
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
  }, [focusedVideoIndex, primaryMenu, popupIndex, episodes, navigate]);

  const fetchEpisodes = useCallback(async () => {
    try {
      // Guard clause to return early if conditions aren't met
      if (!oftv_handle) {
        console.log("Oftv handle is missing.");
        return;
      }

      const apiUrl = `https://api.of.tv/v0/pages/creators/${oftv_handle}`;
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(`Failed to fetch playlists: ${response.statusText}`);
      }

      const data = await response.json();
      const episodes = data?.data?.creator_playlist?.items;

      if (episodes) {
        setEpisodes(episodes);
      } else {
        console.log("No episodes found.");
      }
    } catch (error) {
      console.error("Error fetching episodes:", error);
    }
  }, [oftv_handle]);

  useEffect(() => {
    fetchEpisodes();
  }, [fetchEpisodes]);

  const handlePlay = (episode, index) => {
    // setSelectedEpisode(episode);
    // setPopupIndex(index);
    // setIsPopupFocused(true);
    navigate("/video-player", {
      state: { item: episode?.unique_id },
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

  return (
    <div style={{ padding: "20px" }}>
      {/* <Header heading="Episodes" isFocused={primaryMenu === "Header"} /> */}
      {/* Playlist Header */}
      <div
        style={{
          position: "relative",
          backgroundImage: `url(${
            featured_image[1080] || featured_image[720]
          })`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          height: "40vh",
          borderRadius: "12px",
          marginBottom: "20px",
          color: "#fff",
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: 0,
            background: "rgba(0, 0, 0, 0.6)",
            width: "90%",
            padding: "20px",
            borderRadius: "0 0 12px 12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <img
              src={profile_image?.large}
              alt={`${channel_name} profile`}
              style={{
                width: "70px",
                height: "70px",
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
            <div>
              <h1 style={{ margin: 0, fontSize: "1.2vw", fontWeight: "bold" }}>
                {channel_name}
              </h1>
              <p
                style={{
                  margin: 0,
                  opacity: 0.8,
                  fontSize: "1.2vw",
                }}
              >
                {nickname}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Playlist Description */}
      <p style={{ fontSize: "1vw", fontWeight: "bold", lineHeight: "1.6" }}>
        {channel_description}
      </p>

      {/* Episodes Section */}
      <h2>Episodes</h2>
      <div
        ref={scrollRefVideos}
        style={{
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {episodes?.length > 0 ? (
          episodes.map((episode, index) => (
            <VideoCard
              key={episode?.unique_id}
              video={episode}
              isFocused={focusedVideoIndex === index}
              onMouseOver={() => videoMouseOver(index)}
              onClick={() => handlePlay(episode, index)}
              width={CARD_WIDTH}
              height={CARD_HEIGHT}
            />
          ))
        ) : (
          <p>No episodes available</p>
        )}
      </div>

      {isPopupFocused && selectedEpisode && (
        <VideoActionPopup
          popupIndex={popupIndex}
          setPopupIndex={setPopupIndex}
          playVideo={() => {
            navigate("/video-player", {
              state: { item: selectedEpisode?.unique_id },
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
