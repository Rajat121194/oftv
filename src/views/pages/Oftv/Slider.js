import React, { useEffect, useState, useRef } from "react";
import { FaPlay } from "react-icons/fa";
import "./Slider.css";
import { useNavigate } from "react-router-dom";
import { useWebOs } from "../../../context/WebOsContext";
const Slider = ({
  slides,
  activeSlideIndex,
  onSlideChange,
  primaryMenu,
  onClick,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false); // Track if video is playing
  const videoRefs = useRef([]); // Use an array of refs for each video
  const navigate = useNavigate();
  const webOSVersion = useWebOs();
  // Update loading state when slides are available
  useEffect(() => {
    if (slides && slides.length > 0) {
      setIsLoading(false);
    }
  }, [slides]);

  // Handle video playback and pausing based on active slide
  // useEffect(() => {
  //   if (!isLoading && videoRefs.current) {
  //     // Loop through video refs and handle video play/pause logic
  //     videoRefs.current.forEach((video, index) => {
  //       if (index === activeSlideIndex && video) {
  //         // Show thumbnail first, then after 5 seconds, start the video
  //         setTimeout(() => {
  //           video.play().catch((error) => {
  //             console.error("Error playing video:", error);
  //           });
  //           setIsVideoPlaying(true); // Set video as playing after it starts
  //         }, 5000); // Start video after 5 seconds
  //       } else if (video) {
  //         // Pause other videos when they are not active
  //         video.pause();
  //         video.currentTime = 0; // Reset the video when not active
  //         setIsVideoPlaying(false); // Set video as not playing
  //       }
  //     });
  //   }
  // }, [activeSlideIndex, isLoading]);
  useEffect(() => {
    let isMounted = true;
    const timeouts = [];

    if (!isLoading && videoRefs.current && (webOSVersion !== null || webOSVersion > 5.0)) {
      videoRefs.current.forEach((video, index) => {
        if (index === activeSlideIndex && video) {
          const timeoutId = setTimeout(() => {
            if (isMounted) {
              video.play().catch((error) => {
                console.error("Error playing video:", error);
              });
              setIsVideoPlaying(true);
            }
          }, 5000); // Delay before playing the video
          timeouts.push(timeoutId);
        } else if (video) {
          video.pause();
          video.currentTime = 0;
          if (isMounted) setIsVideoPlaying(false);
        }
      });
    }

    return () => {
      isMounted = false;
      // Clear any timeouts
      timeouts.forEach(clearTimeout);
    };
  }, [activeSlideIndex, isLoading, webOSVersion]);

  // Handle next and previous slide changes
  // const handleNext = () => {
  //   onSlideChange((prev) => (prev + 1) % slides?.length);
  // };

  // const handlePrev = () => {
  //   onSlideChange((prev) => (prev - 1 + slides?.length) % slides?.length);
  // };

  const goToSlide = (index) => {
    // onSlideChange(index);
  };

  // Spinner loader component
  const Loader = () => (
    <div className="loader">
      <div className="spinner"></div>
    </div>
  );

  const playVideo = (unique_id) => {
    navigate("/video-player", {
      state: { item: unique_id },
    });
  };

  return (
    <div className="slider-container">
      {isLoading ? (
        <Loader />
      ) : (
        <div
          className="slides-wrapper"
          style={{
            transform: `translateX(-${activeSlideIndex * 100}%)`,
            transition: "transform 0.3s ease-in-out",
          }}
        >
          {slides &&
            slides.map((slide, index) => (
              <div
                style={{ backgroundColor: "black" }}
                className={`slide ${
                  index === activeSlideIndex ? "active" : ""
                }`}
                key={`${index}${slide?.unique_id}`}
              >
                {primaryMenu === "Slider" && slide?.preview?.mp4 ? (
                  // <>
                  //   {/* Render thumbnail before video */}
                  //   <img
                  //     src={slide?.thumbnail[1080]}
                  //     alt={slide?.title}
                  //     className="slide-image"
                  //     style={{
                  //       display:
                  //         isVideoPlaying || index !== activeSlideIndex
                  //           ? "none"
                  //           : "block", // Hide thumbnail when video is playing
                  //     }}
                  //   />

                  //   {/* Render video only when active and not playing */}
                  //   <video
                  //     ref={(el) => (videoRefs.current[index] = el)}
                  //     className="slide-video video-js vjs-default-skin"
                  //     loop
                  //     muted
                  //     style={{
                  //       display:
                  //         index === activeSlideIndex && isVideoPlaying
                  //           ? "block"
                  //           : "none", // Show video only when active and playing
                  //     }}
                  //     key={slide?.unique_id}
                  //   >
                  //     <source src={slide?.preview?.mp4} type="video/mp4" />
                  //   </video>
                  // </>
                  <>
                    {/* Thumbnail */}
                    <img
                      src={slide?.thumbnail[1080]}
                      alt={slide?.title}
                      className="slide-image"
                      style={{
                        display:
                          webOSVersion <= 5 ||
                          !isVideoPlaying ||
                          index !== activeSlideIndex
                            ? "block"
                            : "none",
                      }}
                    />

                    {/* Video */}
                    {webOSVersion > 5 && (
                      <video
                        ref={(el) => (videoRefs.current[index] = el)}
                        className="slide-video video-js vjs-default-skin"
                        loop
                        muted
                        style={{
                          display:
                            index === activeSlideIndex && isVideoPlaying
                              ? "block"
                              : "none",
                        }}
                        key={slide?.unique_id}
                      >
                        <source src={slide?.preview?.mp4} type="video/mp4" />
                      </video>
                    )}
                  </>
                ) : (
                  <img
                    src={slide?.thumbnail[1080]}
                    alt={slide?.title}
                    className="slide-image"
                  />
                )}

                <div className="slide-content">
                  <h2>{slide?.title}</h2>
                  <p
                    style={{
                      width: "85vw",
                      fontSize: "1.2vw",
                      fontWeight: "bold",
                    }}
                  >
                    {slide?.description}
                  </p>
                  <button
                    className="play-button"
                    onClick={() => {
                      playVideo(slide?.unique_id);
                    }}
                  >
                    <FaPlay className="play-icon" />
                    <span
                      className="play-text"
                      style={{
                        fontSize: "1.2vw",
                        fontWeight: "bold",
                        border:
                          primaryMenu === "PlayButton" && activeSlideIndex
                            ? "2px solid white"
                            : "",
                      }}
                    >
                      Play
                    </span>
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      <div className="dots">
        {slides &&
          slides.map((_, index) => (
            <span
              key={`${index}${_?.unique_id}`}
              className={`dot ${index === activeSlideIndex ? "active" : ""}`}
              onClick={() => goToSlide(index)}
            ></span>
          ))}
      </div>
    </div>
  );
};

export default Slider;

// import React, { useEffect, useState, useRef } from "react";
// import { FaPlay } from "react-icons/fa";
// import "./Slider.css";
// import { useNavigate } from "react-router-dom";

// const Slider = ({
//   slides,
//   activeSlideIndex,
//   onSlideChange,
//   primaryMenu,
//   onClick,
// }) => {
//   const [videoLoaded, setVideoLoaded] = useState(false);
//   const [isLoading, setIsLoading] = useState(true);
//   const videoRef = useRef(null);
//   const navigate = useNavigate();
//   useEffect(() => {
//     if (activeSlideIndex !== null && primaryMenu === "Slider") {
//       setVideoLoaded(false);

//       const timer = setTimeout(() => {
//         setVideoLoaded(true);
//       }, 6000);

//       return () => clearTimeout(timer);
//     } else {
//       setVideoLoaded(false);
//     }
//   }, [activeSlideIndex, primaryMenu]);

//   useEffect(() => {
//     if (videoRef.current && primaryMenu !== "Slider") {
//       videoRef.current.pause();
//       videoRef.current.currentTime = 0;
//     }
//   }, [activeSlideIndex, primaryMenu]);

//   useEffect(() => {
//     if (slides && slides?.length > 0) {
//       setIsLoading(false);
//     }
//   }, [slides]);

//   const handleNext = () => {
//     onSlideChange((prev) => (prev + 1) % slides?.length);
//   };

//   const handlePrev = () => {
//     onSlideChange((prev) => (prev - 1 + slides?.length) % slides?.length);
//   };

//   const goToSlide = (index) => {
//     // onSlideChange(index);
//   };

//   useEffect(() => {
//     if (!isLoading) {
//       const event = new KeyboardEvent("keydown", {
//         key: "ArrowUp",
//         code: "ArrowUp",
//         keyCode: 38,
//         bubbles: true,
//       });
//       document.dispatchEvent(event);
//     }
//   }, [isLoading]);

//   // Spinner loader component
//   const Loader = () => (
//     <div className="loader">
//       <div className="spinner"></div>
//     </div>
//   );

//   const playVideo = (unique_id) => {
//     navigate("/video-player", {
//       state: { item: unique_id },
//     });
//   };

//   return (
//     <div className="slider-container">
//       {isLoading ? (
//         <Loader />
//       ) : (
//         <div
//           className="slides-wrapper"
//           style={{
//             transform: `translateX(-${activeSlideIndex * 100}%)`,
//             transition: "transform 0.3s ease-in-out",
//           }}
//         >
//           {slides &&
//             slides.map((slide, index) => (
//               <div
//                 style={{ backgroundColor: "black" }}
//                 className={`slide ${
//                   index === activeSlideIndex ? "active" : ""
//                 }`}
//                 key={`${index}${slide?.unique_id}`}
//               >
//                 {primaryMenu === "Slider" &&
//                 videoLoaded &&
//                 slide?.preview?.mp4 ? (
//                   <video
//                     ref={videoRef}
//                     className="slide-video video-js vjs-default-skin"
//                     autoPlay
//                     loop
//                     src={slide?.preview?.mp4}
//                     muted
//                     key={slide?.unique_id}
//                   >
//                     {/* <source src={slide?.preview?.mp4} type="video/mp4" /> */}
//                   </video>
//                 ) : (
//                   <img
//                     src={slide?.thumbnail[1080]}
//                     alt={slide?.title}
//                     className="slide-image"
//                   />
//                 )}

//                 <div className="slide-content">
//                   <h2>{slide?.title}</h2>
//                   <p
//                     style={{
//                       width: "85vw",
//                       fontSize: "1.2vw",
//                       fontWeight: "bold",
//                     }}
//                   >
//                     {slide?.description}
//                   </p>
//                   <button
//                     className="play-button"
//                     onClick={() => {
//                       playVideo(slide?.unique_id);
//                     }}
//                   >
//                     <FaPlay className="play-icon" />
//                     <span
//                       className="play-text"
//                       style={{
//                         fontSize: "1.2vw",
//                         fontWeight: "bold",
//                         border:
//                           primaryMenu === "PlayButton" && activeSlideIndex
//                             ? "2px solid white"
//                             : "",
//                       }}
//                     >
//                       Play
//                     </span>
//                   </button>
//                 </div>
//               </div>
//             ))}
//         </div>
//       )}

//       <div className="dots">
//         {slides &&
//           slides.map((_, index) => (
//             <span
//               key={`${index}${_?.unique_id}`}
//               className={`dot ${index === activeSlideIndex ? "active" : ""}`}
//               onClick={() => goToSlide(index)}
//             ></span>
//           ))}
//       </div>
//     </div>
//   );
// };

// export default Slider;

// .............video playy

// import React, { useEffect, useState, useRef } from "react";
// import { FaPlay } from "react-icons/fa";
// import "./Slider.css";
// import { useNavigate } from "react-router-dom";

// const Slider = ({
//   slides,
//   activeSlideIndex,
//   onSlideChange,
//   primaryMenu,
//   onClick,
// }) => {
//   const [isLoading, setIsLoading] = useState(true);
//   const videoRefs = useRef([]); // Use an array of refs for each video
//   const navigate = useNavigate();

//   // Update loading state when slides are available
//   useEffect(() => {
//     if (slides && slides?.length > 0) {
//       setIsLoading(false);
//     }
//   }, [slides]);

//   // Handle video playback and pausing based on active slide
//   useEffect(() => {
//     if (!isLoading && videoRefs.current) {
//       videoRefs.current.forEach((video, index) => {
//         if (index === activeSlideIndex && video) {
//           video.play().catch((error) => {
//             console.error("Error playing video:", error);
//           });
//         } else if (video) {
//           video.pause();
//           video.currentTime = 0; // Reset the video when not active
//         }
//       });
//     }
//   }, [activeSlideIndex, isLoading]);

//   // Handle next and previous slide changes
//   const handleNext = () => {
//     onSlideChange((prev) => (prev + 1) % slides?.length);
//   };

//   const handlePrev = () => {
//     onSlideChange((prev) => (prev - 1 + slides?.length) % slides?.length);
//   };

//   const goToSlide = (index) => {
//     // onSlideChange(index);
//   };

//   // Spinner loader component
//   const Loader = () => (
//     <div className="loader">
//       <div className="spinner"></div>
//     </div>
//   );

//   const playVideo = (unique_id) => {
//     navigate("/video-player", {
//       state: { item: unique_id },
//     });
//   };

//   return (
//     <div className="slider-container">
//       {isLoading ? (
//         <Loader />
//       ) : (
//         <div
//           className="slides-wrapper"
//           style={{
//             transform: `translateX(-${activeSlideIndex * 100}%)`,
//             transition: "transform 0.3s ease-in-out",
//           }}
//         >
//           {slides &&
//             slides.map((slide, index) => (
//               <div
//                 style={{ backgroundColor: "black" }}
//                 className={`slide ${
//                   index === activeSlideIndex ? "active" : ""
//                 }`}
//                 key={`${index}${slide?.unique_id}`}
//               >
//                 {primaryMenu === "Slider" && slide?.preview?.mp4 ? (
//                   <video
//                     ref={(el) => (videoRefs.current[index] = el)} // Assign each video to the ref array
//                     className="slide-video video-js vjs-default-skin"
//                     autoPlay={index === activeSlideIndex} // Autoplay only for the active video
//                     loop
//                     src={slide?.preview?.mp4}
//                     muted
//                     key={slide?.unique_id}
//                     onCanPlay={() => {
//                       // Video is ready to play, set videoLoaded state here if needed
//                     }}
//                   >
//                     {/* <source src={slide?.preview?.mp4} type="video/mp4" /> */}
//                   </video>
//                 ) : (
//                   <img
//                     src={slide?.thumbnail[1080]}
//                     alt={slide?.title}
//                     className="slide-image"
//                   />
//                 )}

//                 <div className="slide-content">
//                   <h2>{slide?.title}</h2>
//                   <p
//                     style={{
//                       width: "85vw",
//                       fontSize: "1.2vw",
//                       fontWeight: "bold",
//                     }}
//                   >
//                     {slide?.description}
//                   </p>
//                   <button
//                     className="play-button"
//                     onClick={() => {
//                       playVideo(slide?.unique_id);
//                     }}
//                   >
//                     <FaPlay className="play-icon" />
//                     <span
//                       className="play-text"
//                       style={{
//                         fontSize: "1.2vw",
//                         fontWeight: "bold",
//                         border:
//                           primaryMenu === "PlayButton" && activeSlideIndex
//                             ? "2px solid white"
//                             : "",
//                       }}
//                     >
//                       Play
//                     </span>
//                   </button>
//                 </div>
//               </div>
//             ))}
//         </div>
//       )}

//       <div className="dots">
//         {slides &&
//           slides.map((_, index) => (
//             <span
//               key={`${index}${_?.unique_id}`}
//               className={`dot ${index === activeSlideIndex ? "active" : ""}`}
//               onClick={() => goToSlide(index)}
//             ></span>
//           ))}
//       </div>
//     </div>
//   );
// };

// export default Slider;
