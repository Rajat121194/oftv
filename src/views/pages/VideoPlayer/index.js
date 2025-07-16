/* eslint-disable no-unused-vars */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useStateRef from "react-usestateref";
import replayIcon from "../../../assets/images/button-replay-black.png";

import playIcon from "../../../assets/images/button-play-white.png";
import Back from "../../../assets/images/back.png";
import Next from "../../../assets/images/next.png";
import Pause from "../../../assets/images/pause.png";
import { getKeyEvent, keyEvents } from "../../../utils/keyEvents";
import Row from "./Row";
import { colors } from "../../../constants";
import { v4 as uuidv4 } from "uuid";
import { sendAnalyticsEvent } from "../../../utils/analytics";
import {useWebOs} from "../../../context/WebOsContext"
import { set, size, throttle } from "lodash";
import { BASE_API_URL } from "../../../utils/apiUrls";
import { DES } from "crypto-js";
import Detail from "../Episodes/Detail";
function VideoPlayer() {
 
  const navigate = useNavigate();
  const location = useLocation();
  const { item } = location?.state || {};
  const playerRef = useRef(null);
  const [videoSrc, setVideoSrc] = useStateRef(null);
  const [videoUniqueId, setVideoUniqueId, videoUniqueIdRef] = useStateRef("");
  const [videoData, setVideoData] = useState(null);
  const [currentVideoData, setCurrentVideoData] = useState(null);
  const [nextVideoData, setNextVideoData] = useState(null);
  const [prevVideoData, setPrevVideoData] = useState(null);
  const [nextVideoSrc, setNextVideoSrc] = useStateRef(null);
  const [prevVideoSrc, setPrevVideoSrc] = useStateRef(null);
  const [moreVideos, setMoreVideos] = useStateRef([]);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false); // State to track play/pause

  const [showControls, setShowControls] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [primaryMenu, setPrimaryMenu, primaryMenuRef] = useState("Play");
  const [activeIndex, setActiveIndex, activeIndexRef] = useStateRef(0);

  const [hoveredButton, setHoveredButton] = useState(null);
  const currentPlayId = useRef(uuidv4());

  const eventsBatch = useRef([]);
  const isPlayingRef = useRef(false);
  const flushIntervalRef = useRef(null);
  const lastPositionRef = useRef(0);
  const totalWatchTimeRef = useRef(0);
  const lastTimeRef = useRef(0);
  const lastTimestampRef = useRef(Date.now());
  const generateNewPlayId = () => uuidv4();


  const webOSVersion= useWebOs();
  
  // If webOS version is greater than 5, show unsupported message
 
  // Flush events every 5 seconds if any exist
  const flushEvents = useCallback(() => {
    if (eventsBatch.current.length > 0) {
      sendAnalyticsEvent("v", {
        events: eventsBatch.current,
      });
      eventsBatch.current = [];
    }
  }, []);
  // Set up interval for flushing events
  useEffect(() => {
    flushIntervalRef.current = setInterval(flushEvents, 5000);
    return () => clearInterval(flushIntervalRef.current);
  }, [flushEvents]);

  console.log("videoUniqueIdreff", videoUniqueIdRef.current);
  // Fetch video data
  useEffect(() => {
    const fetchVideoData = async () => {
      if (!item) return;

      const apiUrl = `${BASE_API_URL}/pages/videos/${item}`;
      try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error("Failed to fetch video data");

        const videoData = await response.json();
        const video = videoData?.data?.video;
        const nextVideo = videoData?.data?.next_video;
        const prevVideo = videoData?.data?.prev_video;
        console.log("video data iss...", videoData);
        if (video?.video_src) {
          setVideoSrc(video.video_src);
          setVideoUniqueId(video?.unique_id);
          setVideoData(video);
          setCurrentVideoData(video);
        }
        if (nextVideo?.video_src) {
          setNextVideoSrc(nextVideo.video_src);
          setNextVideoData(nextVideo);
        }
        if (prevVideo?.video_src) {
          setPrevVideoSrc(prevVideo.video_src);
          setPrevVideoData(prevVideo);
        }

        setMoreVideos(videoData?.data?.more_to_watch?.items || []);
      } catch (error) {
        console.error("Error fetching video data:", error);
      }
    };
    fetchVideoData();
  }, [
    item,
    setVideoSrc,
    setVideoUniqueId,
    setNextVideoSrc,
    setPrevVideoSrc,
    setMoreVideos,
  ]);

  // Format time into MM:SS

  useEffect(() => {
    if (!videoSrc || !playerRef.current || !videoUniqueId) return;

    // Reset for new video session
    currentPlayId.current = uuidv4();
    eventsBatch.current = [];
    lastPositionRef.current = 0;
   

    const player = window.videojs(playerRef.current, {
      controls: false,
      autoplay: true,
      preload: "auto",
      fluid: true,
    });

    player.src({ src: videoSrc, type: "application/x-mpegURL" });

    const updateProgress = () => {
      const currentTime = player.currentTime();
      setCurrentTime(currentTime);
      setDuration(player.duration());
      setProgress((currentTime / player.duration()) * 100 || 0);
    };

    // Smart timeupdate handler
    const handleTimeUpdate = throttle(() => {
      if (!isPlayingRef.current) return;
    
      const currentTime = player.currentTime();
      const now = Date.now();
    
      const timeWatched = (now - lastTimestampRef.current) / 1000;
    
      // Only count time if user didn’t seek (jump too much)
      const positionDelta = Math.abs(currentTime - lastPositionRef.current);
      if (positionDelta < 1.5) {
        totalWatchTimeRef.current += timeWatched;
      }
    
      eventsBatch.current.push({
        app: "LGTV",
        captured_at: new Date().toISOString(),
        video_play_id: currentPlayId.current,
        video_unique_id: videoUniqueIdRef.current,
        event_type: "VIDEO_TIMEUPDATE",
        playback_seconds: currentTime,
        cumulative_watch_time: totalWatchTimeRef.current,
      });
    
      lastTimestampRef.current = now;
      lastPositionRef.current = currentTime;
    }, 1000);
    

    const handlePlay = () => {
      isPlayingRef.current = true;
      setIsPlaying(true);
      eventsBatch.current.push({
        app: "LGTV",
        captured_at: new Date().toISOString(),
        video_play_id: currentPlayId.current,
        video_unique_id: videoUniqueIdRef.current,
        event_type: "VIDEO_PLAY",
        playback_seconds: 0,
        cumulative_watch_time: 0,
      });
    };

    const handlePause = () => {

      const now = Date.now();
      const timeWatched = (now - lastTimestampRef.current) / 1000;
      totalWatchTimeRef.current += timeWatched;
      lastTimestampRef.current = now;
      isPlayingRef.current = false;
      setIsPlaying(false);
      const currentTime = player.currentTime();
      eventsBatch.current.push({
        app: "LGTV",
        captured_at: new Date().toISOString(),
        video_play_id: currentPlayId.current,
        video_unique_id: videoUniqueIdRef.current,
        event_type: "VIDEO_PAUSE",
        playback_seconds: currentTime,
        cumulative_watch_time: totalWatchTimeRef.current,

      });
      flushEvents(); // Immediate flush on pause
    };

    const handleEnded = () => {
      const duration = player.duration();
      eventsBatch.current.push({
        app: "LGTV",
        captured_at: new Date().toISOString(),
        video_play_id: currentPlayId.current,
        video_unique_id: videoUniqueIdRef.current,
        event_type: "VIDEO_ENDED",
        playback_seconds: duration,
        cumulative_watch_time: duration,
      });
      flushEvents();
    };

    // Event listeners
    player.on("timeupdate", updateProgress);
    player.on("timeupdate", handleTimeUpdate);
    player.on("play", handlePlay);
    player.on("pause", handlePause);
    player.on("ended", handleEnded);
    player.on("seeked", handleSeek);
    player.off("seeked", handleSeek);

    player.play();

    return () => {
      // End session event
      eventsBatch.current.push({
        app: "LGTV",
        captured_at: new Date().toISOString(),
        video_play_id: currentPlayId.current,
        video_unique_id: videoUniqueIdRef.current,
        event_type: "VIDEO_ENDSESSION",
        playback_seconds: player.currentTime(),
        cumulative_watch_time: totalWatchTimeRef.current,
      });
      flushEvents();

      // Cleanup
      player.off("timeupdate", updateProgress);
      player.off("timeupdate", handleTimeUpdate);
      player.off("play", handlePlay);
      player.off("pause", handlePause);
      player.off("ended", handleEnded);
      handleTimeUpdate.cancel();
      player.dispose();
    };
  }, [videoSrc, videoUniqueId, flushEvents, videoUniqueIdRef]);

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleSeek = (e) => {
    const player = window.videojs(playerRef.current);
    const newTime = (e.nativeEvent.offsetX / e.target.offsetWidth) * duration;
    lastTimestampRef.current = Date.now(); // Reset timestamp to now after seek
    lastPositionRef.current = player.currentTime(); // Reset position
    player.currentTime(newTime);
  };

  const handlePlayPause = () => {
    const player = window.videojs(playerRef.current);
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  };

  const handleMouseEnter = (buttonName) => {
    setHoveredButton(buttonName);
    setPrimaryMenu(buttonName);
  };

  const handleMouseLeave = () => {
    setHoveredButton(null);
  };

  const handleNext = () => {
    const player = window.videojs(playerRef.current);
    currentPlayId.current = generateNewPlayId();
    player.src({ src: nextVideoSrc, type: "application/x-mpegURL" });
    videoUniqueIdRef.current = nextVideoData?.unique_id;
    setCurrentVideoData(nextVideoData);
  };

  const handlePrev = () => {
    const player = window.videojs(playerRef.current);
    currentPlayId.current = generateNewPlayId();
    player.src({ src: prevVideoSrc, type: "application/x-mpegURL" });
    videoUniqueIdRef.current = prevVideoData?.unique_id;
    setCurrentVideoData(prevVideoData);
  };

  const handleProgressKey = useCallback(
    (keyEvent) => {
      console.log("Primary Menu:", primaryMenu);

      const player = window.videojs(playerRef.current);
      if (primaryMenu === "Progress") {
        if (keyEvent === keyEvents.ArrowRight) {
          console.log("Seek Forward");

          // Get the current time and add 5 seconds
          const currentTime = player.currentTime();
          player.currentTime(currentTime + 5); // Seek forward by 5 seconds
        } else if (keyEvent === keyEvents.ArrowLeft) {
          console.log("Seek Backward");

          // Get the current time and subtract 5 seconds
          const currentTime = player.currentTime();
          player.currentTime(currentTime - 5); // Seek backward by 5 seconds
        } else if (keyEvent === keyEvents.ArrowUp) {
          setPrimaryMenu("Play");
          handlePlayKey(keyEvent);
        } else if (keyEvent === keyEvents.ArrowDown) {
          setPrimaryMenu("MoreVideos");
          handleMoreVideosKey(keyEvent);
        }
      }
    },
    [primaryMenu]
  );

  const handleMoreVideosKey = useCallback(
    (action) => {
      console.log("Primary Menu:", primaryMenu);
      if (primaryMenu === "MoreVideos") {
        if (action === keyEvents.ArrowUp) {
          setPrimaryMenu("Progress");
          handleProgressKey(action);
        }
        if (action === keyEvents.ArrowLeft) {
          if (activeIndex > 0) {
            setActiveIndex(activeIndexRef.current - 1);
          }
        }
        if (action === keyEvents.ArrowRight) {
          if (activeIndex >= moreVideos.length - 1) {
            setActiveIndex(0);
          }
          setActiveIndex(activeIndexRef.current + 1);
        }
        if (action === keyEvents.Enter) {
          const player = window.videojs(playerRef.current);
          currentPlayId.current = generateNewPlayId();
          player.src({
            src: moreVideos[activeIndex]?.video_src,
            type: "application/x-mpegURL",
          });
          videoUniqueIdRef.current = moreVideos[activeIndex]?.unique_id;
          setCurrentVideoData(moreVideos[activeIndex]);
          console.log("morbvdb", moreVideos[activeIndex].unique_id);
        }
        if (action === keyEvents.Back) {
          sessionStorage.removeItem("video_play_id");
          navigate(-1);
        }
      }
    },
    [
      primaryMenu,
      setPrimaryMenu,
      handleProgressKey,
      setActiveIndex,
      navigate,
      activeIndexRef,
      moreVideos,
      activeIndex,
      videoUniqueIdRef
    ]
  );

  const handlePlayKey = useCallback(
    (action) => {
      console.log("Primary Menu:", primaryMenu);
      if (primaryMenu === "Play") {
        if (action === keyEvents.Enter) {
          const player = window.videojs(playerRef.current);

          console.log("videoDataa", videoData);

          if (player.paused()) {
            player.play();

            console.log("Video is now playing");
          } else {
            player.pause();

            console.log("Video is now paused");
          }
        }
        // Handle play/pause logic
        if (action === keyEvents.ArrowLeft) {
          setPrimaryMenu("Prev");
          handlePrevKey(action);
        }
        if (action === keyEvents.ArrowRight) {
          setPrimaryMenu("Next");
          handleNextKey(action);
        }
        if (action === keyEvents.ArrowDown) {
          setPrimaryMenu("Progress");
          setShowControls(true);
          handleProgressKey(action);
        }
        if (action === keyEvents.ArrowUp) {
        setPrimaryMenu("Details");
        handleDetailKey(action);
        }
        if (action === keyEvents.Back) {
          navigate(-1);
        }
      }
      console.log("Play/Pause key pressed");
    },
    [primaryMenu]
  );

  const handleNextKey = useCallback(
    (action) => {
      console.log("Primary Menu:", primaryMenu);
      if (primaryMenu === "Next") {
        if (action === keyEvents.ArrowLeft) {
          setPrimaryMenu("Play");
          handlePlayKey(action);
        }
        if (action === keyEvents.ArrowRight) {
          setPrimaryMenu("Replay");
          handleReplayKey(action);
        }
        if (action === keyEvents.Enter) {
          const player = window.videojs(playerRef.current);
          currentPlayId.current = generateNewPlayId();
          player.src({ src: nextVideoSrc, type: "application/x-mpegURL" });
          videoUniqueIdRef.current = nextVideoData?.unique_id;
          setCurrentVideoData(nextVideoData);
        }
        if (action === keyEvents.ArrowDown) {
          setShowControls(true);
          setPrimaryMenu("Progress");
          handleProgressKey(action);
        }
        if (action === keyEvents.ArrowUp) {
          setPrimaryMenu("Details");
          handleDetailKey(action);
        }
        if (action === keyEvents.Back) {
          navigate(-1);
        }
      }
      console.log("Next Video");
    },
    [primaryMenu]
  );

  const handlePrevKey = useCallback(
    (action) => {
      console.log("Primary Menu:", primaryMenu);
      if (primaryMenu === "Prev") {
        if (action === keyEvents.ArrowLeft) {
          setPrimaryMenu("Replay");
          handleReplayKey(action);
        }
        if (action === keyEvents.ArrowRight) {
          setPrimaryMenu("Play");
          handlePlayKey(action);
        }
        if (action === keyEvents.Enter) {
          const player = window.videojs(playerRef.current);
          currentPlayId.current = generateNewPlayId();
          player.src({ src: prevVideoSrc, type: "application/x-mpegURL" });
          videoUniqueIdRef.current = prevVideoData?.unique_id;
          setCurrentVideoData(prevVideoData);
        }
        if (action === keyEvents.ArrowDown) {
          setShowControls(true);
          setPrimaryMenu("Progress");
          handleProgressKey(action);
        }
        if (action === keyEvents.ArrowUp) {
          setPrimaryMenu("Details");
          handleDetailKey(action);
        }
        if (action === keyEvents.Back) {
          navigate(-1);
        }
      }
      console.log("Previous Video");
    },
    [primaryMenu]
  );

  const handleReplayKey = useCallback(
    (action) => {
      console.log("Primary Menu:", primaryMenu);
      if (primaryMenu === "Replay") {
        if (action === keyEvents.ArrowLeft) {
          setPrimaryMenu("Play");
          handlePlayKey(action);
        }
        if (action === keyEvents.ArrowRight) {
          setPrimaryMenu("Prev");
          handlePrevKey(action);
        }
        if (action === keyEvents.Enter) {
          const player = window.videojs(playerRef.current);
          currentPlayId.current = generateNewPlayId();
          player.src({ src: videoSrc, type: "application/x-mpegURL" });
          videoUniqueIdRef.current = videoData?.unique_id;
          setCurrentVideoData(videoData);
        }
        if (action === keyEvents.ArrowDown) {
          setShowControls(true);
          setPrimaryMenu("Progress");
          handleProgressKey(action);
        }
        if (action === keyEvents.ArrowUp) {
          setPrimaryMenu("Details");
        handleDetailKey(action);
        }
        if (action === keyEvents.Back) {
          navigate(-1);
        }
      }
      console.log("Replay Video");
    },
    [primaryMenu]
  );
  const handleDetailKey = useCallback(
    (action) => {
      console.log("Primary Menu:", primaryMenu);
      if (primaryMenu === "Details") {
        if (action === keyEvents.Enter) {
          setShowDetail(true);
        } else if (action === keyEvents.ArrowDown) {
          setPrimaryMenu("Play");
          setShowControls(true);
          handlePlayKey(keyEvents);
        } else if (action === keyEvents.ArrowUp) {
          setShowControls(false);
        } else if (action === keyEvents.Back) {
          if (showDetail) {
            setShowDetail(false); 
           
          } else {
          
            navigate(-1); 
          }
        }
      }
      console.log("Replay Video");
    },
    [primaryMenu, showDetail, setShowDetail]
  );
  

  const handleDetail=()=>{
    setShowDetail(true);
    setPrimaryMenu("Details");
  }
  useEffect(() => {
    const keyEventListener = (e) => {
      console.log(">>1", e.key);
      const keyEvent = getKeyEvent(e);

      if (!keyEvent) return;

      if (primaryMenu === "Play") {
        handlePlayKey(keyEvent);
      } else if (primaryMenu === "Progress") {
        handleProgressKey(keyEvent);
      } else if (primaryMenu === "MoreVideos") {
        handleMoreVideosKey(keyEvent);
      } else if (primaryMenu === "Next") {
        handleNextKey(keyEvent);
      } else if (primaryMenu === "Prev") {
        handlePrevKey(keyEvent);
      } else if (primaryMenu === "Replay") {
        handleReplayKey(keyEvent);
      }else if (primaryMenu === "Details") {
        handleDetailKey(keyEvent);
      }

     // Only navigate back if detail view is not open
  if (keyEvent === keyEvents.Back && !showDetail) {
    const from = location.state?.from;
console.log("form is ..", from)
console.log("form is .. play", location?.state?.playlist)
    if (from === "episodes") {
      navigate("/episodes",{state:{
        playlist:location?.state?.playlist
      }});
    } else {
      navigate(-1); 
    }
  }
    };

    document.addEventListener("keydown", keyEventListener);

    // Cleanup event listener
    return () => {
      document.removeEventListener("keydown", keyEventListener);
    };
  }, [
    handleMoreVideosKey,
    handleNextKey,
    handlePlayKey,
    handlePrevKey,
    handleProgressKey,
    handleReplayKey,
    navigate,
    primaryMenu,
    handleDetailKey,
    showDetail,
    location?.state.from,
    location.state.playlist
   
  ]);
  if (webOSVersion !== null && webOSVersion < 5.0 ) {
    return (
      <div
        style={{
          padding: '20px',
          fontFamily: 'sans-serif',
          textAlign: 'center',
          height: '100vh',
          width: '100vw',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'white',
          backgroundColor: 'black',
          boxSizing: 'border-box',
        }}
      >
        <h2
          style={{
            fontSize: 'clamp(24px, 5vw, 60px)', // Responsive, scales between 24px and 60px
            marginBottom: '20px',
          }}
        >
          {/* Unsupported LG TV Version */}
          ⚠️ Unsupported LG TV Version ⚠️


        </h2>
        <p
          style={{
            fontSize: 'clamp(16px, 2.5vw, 32px)',
            maxWidth: '90%',
            lineHeight: 1.4,
          }}
        >
          {/* Your TV is running webOS {webOSVersion}, which is not supported by this app.
           */}
           OFTV requires LGTV Version 5.0 or later to function<br />
           Current version: {webOSVersion}
        </p>
        <p
          style={{
            fontSize: 'clamp(14px, 2vw, 28px)',
            maxWidth: '90%',
            lineHeight: 1.4,
            marginTop: '12px',
          }}
        >
          {/* Please update your TV or use a newer model.
           */}
           If possible, update your TV and try opening OFTV again
        </p>
      </div>
    );
  }
  
  console.log("actiev index is ....", activeIndex);
  return (
    <div
      style={{ textAlign: "center", position: "relative" }}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      

      {/* Close Button */}
      {/* <button
        style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          zIndex: 1000,
          backgroundColor: "#00aff0",
          color: "white",
          border: "none",
          borderRadius: "50%",
          width: "40px",
          height: "40px",
          fontSize: "18px",
          cursor: "pointer",
        }}
        onClick={() => navigate(-1)}
      >
        X
      </button> */}

      {/* Video Player */}
      
      <video
        ref={playerRef}
        className="video-js vjs-default-skin"
        data-setup="{}"
        width="640"
        height="360"
      >
        <p className="vjs-no-js">
          To view this video, please enable JavaScript or use a browser that
          supports HTML5 video.
        </p>
      </video>
      <h1>{/* {JSON.stringify(videoUniqueIdRef.current)} */}</h1>

      {/* Controls */}
      {showControls && (
        <>
        <div className="myDiv">
        <h3
  style={{
    fontSize: "2rem", // Increase font size
    color: "#ffffff", // Bright white
    fontWeight: "bold", // Make it stand out
    textShadow: "2px 2px 4px rgba(0,0,0,0.7)", // Add shadow for better contrast
    margin: 0,
  }}
>
  {currentVideoData?.title}
</h3>

        <button
          style={{
            backgroundColor: "#00aff0",
            color: "white",
            border:primaryMenu==="Details"? "2px solid #fff":"none",
            borderRadius: "5px",
            padding: "8px 12px",
         
            cursor: "pointer",
            fontSize:"1.5rem"
          }}
          onClick={handleDetail}
          onMouseEnter={() => handleMouseEnter("Details")}
        >
          Details
        </button>
      </div>
          <div
            style={{
              position: "absolute",
              bottom: "-8rem",
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
              background: "transparent",
              padding: "10px",
              borderRadius: "5px",
              width: "80%",
              color: "white",
              overflowY: "hidden",
            }}
          >
            {/* Control Buttons */}
            <div
              style={{
                display: "flex",
                gap: "10px",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <button
                onClick={() => {
                  const player = window.videojs(playerRef.current);
                  player.src({ src: videoSrc, type: "application/x-mpegURL" });
                  videoUniqueIdRef.current = videoData?.unique_id;
                  setCurrentVideoData(videoData);
                }}
                onMouseEnter={() => handleMouseEnter("Replay")}
                onMouseLeave={handleMouseLeave}
                style={{
                  position: "absolute",
                  left: 0,
                  color: "black",
                  height: "4vw",
                  width: "4vw",
                  borderRadius: "50%",
                  borderColor: "white",
                  backgroundColor:
                    primaryMenu === "Replay" || hoveredButton === "Replay"
                      ? `${colors.primary}`
                      : "",
                }}
              >
                <img
                  src={replayIcon}
                  alt="Replay"
                  style={{ width: 30, height: 30 }}
                />
              </button>

              {/* Previous Button */}
              <button
                onClick={handlePrev}
                onMouseEnter={() => handleMouseEnter("Prev")}
                onMouseLeave={handleMouseLeave}
                style={{
                  color: "black",
                  height: "4vw",
                  width: "4vw",
                  borderRadius: "50%",
                  fontSize: 30,
                  borderColor: "white",
                  backgroundColor:
                    primaryMenu === "Prev" || hoveredButton === "Prev"
                      ? `${colors.primary}`
                      : "",
                }}
              >
                <img src={Back} style={{ width: 30, height: 30 }} alt="Play" />
              </button>

              {/* Play/Pause Button */}
              <button
                onClick={handlePlayPause}
                onMouseEnter={() => handleMouseEnter("Play")}
                onMouseLeave={handleMouseLeave}
                style={{
                  color: "black",
                  height: "4vw",
                  width: "4vw",
                  borderRadius: "50%",
                  borderColor: "white",
                  backgroundColor:
                    primaryMenu === "Play" ? `${colors.primary}` : "",
                }}
              >
                {isPlaying ? (
                  <span style={{ fontSize: 40 }}>
                    <img
                      src={Pause}
                      style={{ width: 30, height: 30 }}
                      alt="Play"
                    />
                  </span>
                ) : (
                  <img
                    src={playIcon}
                    style={{ width: 30, height: 30 }}
                    alt="Play"
                  />
                )}
              </button>

              {/* Next Button */}
              <button
                onClick={handleNext}
                onMouseEnter={() => handleMouseEnter("Next")}
                onMouseLeave={handleMouseLeave}
                style={{
                  color: "black",
                  height: "4vw",
                  width: "4vw",
                  fontSize: 30,
                  borderRadius: "50%",
                  borderColor: "white",
                  backgroundColor:
                    primaryMenu === "Next" || hoveredButton === "Next"
                      ? `${colors.primary}`
                      : "",
                }}
              >
                <img src={Next} style={{ width: 30, height: 30 }} alt="Play" />
              </button>
            </div>

            {/* Progress Bar */}
            <div
              style={{
                height: "10px",
                width: "100%",
                background: "white",
                borderRadius: "5px",
                cursor: "pointer",
                border:
                  primaryMenu === "Progress" || hoveredButton === "Progress"
                    ? "2px solid white"
                    : "",
              }}
              onClick={handleSeek}
              onMouseEnter={() => handleMouseEnter("Progress")}
              onMouseLeave={handleMouseLeave}
            >
              <div
                style={{
                  height: "100%",
                  width: `${progress}%`,
                  background: "#00aff0",
                  borderRadius: "5px",
                }}
              />
            </div>

            {/* Time Display */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "2vw",
                marginTop: "2vw",
              }}
            >
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>

            {/* Video List below Progress Bar */}
            <div>
              <Row
                heading="More To Watch"
                data={moreVideos}
                activeIndex={activeIndex}
                setActiveIndex={setActiveIndex}
                isFocused={true} // Set to true if this row is currently focused
                onPlayEpisode={(episode) =>
                  console.log("Playing episode:", episode)
                }
                primaryMenu={primaryMenu}
              />
            </div>
          </div>

         {showDetail&& <Detail  focusedVideo={currentVideoData}/>}
        </>
      )} 
    </div>
  );
}

export default VideoPlayer;
