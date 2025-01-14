import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useStateRef from "react-usestateref";
import replayIcon from "../../../assets/images/button-replay-black.png";
import { FaStepForward, FaStepBackward } from "react-icons/fa";
import playIcon from "../../../assets/images/button-play-white.png";
import Back from "../../../assets/images/back.png";
import Next from "../../../assets/images/next.png";
import Pause from "../../../assets/images/pause.png";
import { getKeyEvent, keyEvents } from "../../../utils/keyEvents";
import Row from "./Row";
import { colors } from "../../../constants";
function VideoPlayer() {
  const navigate = useNavigate();
  const location = useLocation();
  const { item } = location?.state || {};
  const playerRef = useRef(null);
  const [videoSrc, setVideoSrc] = useStateRef(null);
  const [nextVideoSrc, setNextVideoSrc] = useStateRef(null);
  const [prevVideoSrc, setPrevVideoSrc] = useStateRef(null);
  const [moreVideos, setMoreVideos] = useStateRef([]);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false); // State to track play/pause
  const controlsTimeoutRef = useRef(null);
  const [showControls, setShowControls] = useState(false);
  const [primaryMenu, setPrimaryMenu, primaryMenuRef] = useState("Play");
  const [activeIndex, setActiveIndex, activeIndexRef] = useStateRef(0);
  const [focusedItemIndex, setFocusedItemIndex, focusedItemIndexRef] =
    useStateRef(0);
  const [hoveredButton, setHoveredButton] = useState(null);
  // Fetch video data
  useEffect(() => {
    const fetchVideoData = async () => {
      if (!item) return;

      const apiUrl = `https://api.of.tv/v0/pages/videos/${item}`;
      try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error("Failed to fetch video data");

        const videoData = await response.json();
        const video = videoData?.data?.video;
        const nextVideo = videoData?.data?.next_video;
        const prevVideo = videoData?.data?.prev_video;
        if (video?.video_src) setVideoSrc(video.video_src);
        if (nextVideo?.video_src) setNextVideoSrc(nextVideo.video_src);
        if (prevVideo?.video_src) setPrevVideoSrc(prevVideo.video_src);
        setMoreVideos(videoData?.data?.more_to_watch?.items || []);
      } catch (error) {
        console.error("Error fetching video data:", error);
      }
    };
    fetchVideoData();
  }, [item]);

  useEffect(() => {
    if (!videoSrc || !playerRef.current) return;

    const player = window.videojs(playerRef.current, {
      controls: false,
      autoplay: true,
      preload: "auto",
      fluid: true,
    });

    player.src({ src: videoSrc, type: "application/x-mpegURL" });

    const updateProgress = () => {
      setCurrentTime(player.currentTime());
      setDuration(player.duration());
      setProgress((player.currentTime() / player.duration()) * 100 || 0);
    };
    console.log("playerr", player);
    player.on("timeupdate", updateProgress);
    player.on("loadedmetadata", () => setDuration(player.duration()));
    player.on("play", () => setIsPlaying(true));
    player.on("pause", () => setIsPlaying(false));

    player.play();

    return () => {
      player.off("timeupdate", updateProgress);
      player.dispose();
    };
  }, [videoSrc]);

  // Format time into MM:SS
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleSeek = (e) => {
    const player = window.videojs(playerRef.current);
    const newTime = (e.nativeEvent.offsetX / e.target.offsetWidth) * duration;
    player.currentTime(newTime);
  };

  const toggleMute = () => {
    const player = window.videojs(playerRef.current);
    player.muted(!isMuted);
    setIsMuted(!isMuted);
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
    player.src({ src: nextVideoSrc, type: "application/x-mpegURL" });
  };

  const handlePrev = () => {
    const player = window.videojs(playerRef.current);
    player.src({ src: prevVideoSrc, type: "application/x-mpegURL" });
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

          player.src({
            src: moreVideos[activeIndex]?.video_src,
            type: "application/x-mpegURL",
          });
        }
        if (action === keyEvents.Back) {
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
    ]
  );

  const handlePlayKey = useCallback(
    (action) => {
      console.log("Primary Menu:", primaryMenu);
      if (primaryMenu === "Play") {
        if (action === keyEvents.Enter) {
          const player = window.videojs(playerRef.current);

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
          setShowControls(false);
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
          player.src({ src: nextVideoSrc, type: "application/x-mpegURL" });
        }
        if (action === keyEvents.ArrowDown) {
          setShowControls(true);
          setPrimaryMenu("Progress");
          handleProgressKey(action);
        }
        if (action === keyEvents.ArrowUp) {
          setShowControls(false);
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
          player.src({ src: prevVideoSrc, type: "application/x-mpegURL" });
        }
        if (action === keyEvents.ArrowDown) {
          setShowControls(true);
          setPrimaryMenu("Progress");
          handleProgressKey(action);
        }
        if (action === keyEvents.ArrowUp) {
          setShowControls(false);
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
          player.src({ src: videoSrc, type: "application/x-mpegURL" });
        }
        if (action === keyEvents.ArrowDown) {
          setShowControls(true);
          setPrimaryMenu("Progress");
          handleProgressKey(action);
        }
        if (action === keyEvents.ArrowUp) {
          setShowControls(false);
        }
        if (action === keyEvents.Back) {
          navigate(-1);
        }
      }
      console.log("Replay Video");
    },
    [primaryMenu]
  );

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
      }

      if (keyEvent === keyEvents.Back) {
        navigate(-1);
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
  ]);
  console.log("actiev index is ....", activeIndex);
  return (
    <div
      style={{ textAlign: "center", position: "relative", overflowY: "hidden" }}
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

      {/* Controls */}
      {showControls && (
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
      )}
    </div>
  );
}

export default VideoPlayer;
