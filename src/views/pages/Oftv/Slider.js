// import React from "react";
// import "./Slider.css"; // Assuming you'll add styles here

// const Slider = ({ slides, activeSlideIndex, onSlideChange }) => {
//   const handleNext = () => {
//     onSlideChange((prev) => (prev + 1) % slides.length);
//   };

//   const handlePrev = () => {
//     onSlideChange((prev) => (prev - 1 + slides.length) % slides.length);
//   };

//   const goToSlide = (index) => {
//     onSlideChange(index);
//   };

//   return (
//     <div className="slider-container">
//       <div
//         className="slides-wrapper"
//         style={{
//           transform: `translateX(-${activeSlideIndex * 100}%)`,
//           transition: "transform 0.3s ease-in-out", // Smooth transition
//         }}
//       >
//         {slides &&
//           slides.map((slide, index) => (
//             <div
//               className={`slide ${index === activeSlideIndex ? "active" : ""}`}
//               key={`${index}${slide?.unique_id}`}
//             >
//               <img
//                 src={slide?.thumbnail[1080]}
//                 alt={slide.title}
//                 className="slide-image"
//               />
//               <div className="slide-content">
//                 <h2>{slide.title}</h2>
//                 <p>{slide.description}</p>
//                 <button
//                   className="play-button "
//                   style={{ display: "flex", justifyContent: "flex-start" }}
//                 >
//                   Play
//                 </button>
//               </div>
//             </div>
//           ))}
//       </div>

//       <button className="arrow left" onClick={handlePrev}>
//         &#10094;
//       </button>
//       <button className="arrow right" onClick={handleNext}>
//         &#10095;
//       </button>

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
// js
// import React, { useEffect, useState, useRef } from "react";
// import "./Slider.css"; // Assuming you'll add styles here

// const Slider = ({ slides, activeSlideIndex, onSlideChange, primaryMenu }) => {
//   const [videoLoaded, setVideoLoaded] = useState(false);
//   const videoRef = useRef(null);

//   // Function to handle video playback after delay
//   useEffect(() => {
//     if (activeSlideIndex !== null && primaryMenu === "Slider") {
//       // Reset video state when the slide changes
//       setVideoLoaded(false);

//       const timer = setTimeout(() => {
//         setVideoLoaded(true);
//       }, 1000); // Delay of 1 second before video starts

//       return () => clearTimeout(timer);
//     } else {
//       setVideoLoaded(false); // Stop video loading if not in "Slider" mode
//     }
//   }, [activeSlideIndex, primaryMenu]);

//   // Stop the video when the slide changes or becomes inactive
//   useEffect(() => {
//     if (videoRef.current && primaryMenu !== "Slider") {
//       videoRef.current.pause();
//       videoRef.current.currentTime = 0; // Reset video to the start
//     }
//   }, [activeSlideIndex, primaryMenu]);

//   const handleNext = () => {
//     onSlideChange((prev) => (prev + 1) % slides.length);
//   };

//   const handlePrev = () => {
//     onSlideChange((prev) => (prev - 1 + slides.length) % slides.length);
//   };

//   const goToSlide = (index) => {
//     onSlideChange(index);
//   };

//   return (
//     <div className="slider-container">
//       <div
//         className="slides-wrapper"
//         style={{
//           transform: `translateX(-${activeSlideIndex * 100}%)`,
//           transition: "transform 0.3s ease-in-out", // Smooth transition
//         }}
//       >
//         {slides &&
//           slides.map((slide, index) => (
//             <div
//               className={`slide ${index === activeSlideIndex ? "active" : ""}`}
//               key={`${index}${slide?.unique_id}`}
//             >
//               {/* Only show the video if primaryMenu is "Slider" and video is loaded */}
//               {primaryMenu === "Slider" &&
//               videoLoaded &&
//               slide?.preview?.mp4 ? (
//                 <video
//                   ref={videoRef}
//                   className="slide-video"
//                   controls
//                   autoPlay
//                   loop
//                   muted
//                   key={slide?.unique_id}
//                 >
//                   <source src={slide?.preview?.mp4} type="video/mp4" />
//                 </video>
//               ) : (
//                 <img
//                   src={slide?.thumbnail[1080]}
//                   alt={slide.title}
//                   className="slide-image"
//                 />
//               )}
//               <div className="slide-content">
//                 <h2>{slide.title}</h2>
//                 <p>{slide.description}</p>
//                 <button className="play-button">Play</button>
//               </div>
//             </div>
//           ))}
//       </div>

//       <button className="arrow left" onClick={handlePrev}>
//         &#10094;
//       </button>
//       <button className="arrow right" onClick={handleNext}>
//         &#10095;
//       </button>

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
import React, { useEffect, useState, useRef } from "react";
import "./Slider.css"; // Assuming you'll add styles here
import { FaPlay } from "react-icons/fa";

const Slider = ({ slides, activeSlideIndex, onSlideChange, primaryMenu }) => {
  const [videoLoaded, setVideoLoaded] = useState(false);
  const videoRef = useRef(null);

  // Function to handle video playback after delay
  useEffect(() => {
    if (activeSlideIndex !== null && primaryMenu === "Slider") {
      // Reset video state when the slide changes
      setVideoLoaded(false);

      const timer = setTimeout(() => {
        setVideoLoaded(true);
      }, 6000); // Delay of 1 second before video starts

      return () => clearTimeout(timer);
    } else {
      setVideoLoaded(false); // Stop video loading if not in "Slider" mode
    }
  }, [activeSlideIndex, primaryMenu]);

  // Stop the video when the slide changes or becomes inactive
  useEffect(() => {
    if (videoRef.current && primaryMenu !== "Slider") {
      videoRef.current.pause();
      videoRef.current.currentTime = 0; // Reset video to the start
    }
  }, [activeSlideIndex, primaryMenu]);

  const handleNext = () => {
    onSlideChange((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    onSlideChange((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index) => {
    onSlideChange(index);
  };

  return (
    <div className="slider-container">
      <div
        className="slides-wrapper"
        style={{
          transform: `translateX(-${activeSlideIndex * 100}%)`,
          transition: "transform 0.3s ease-in-out", // Smooth transition
        }}
      >
        {slides &&
          slides.map((slide, index) => (
            <div
              className={`slide ${index === activeSlideIndex ? "active" : ""}`}
              key={`${index}${slide?.unique_id}`}
            >
              {/* Only show the video if primaryMenu is "Slider" and video is loaded */}
              {primaryMenu === "Slider" &&
              videoLoaded &&
              slide?.preview?.mp4 ? (
                <video
                  ref={videoRef}
                  className="slide-video"
                  autoPlay
                  loop
                  muted
                  key={slide?.unique_id}
                >
                  <source src={slide?.preview?.mp4} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={slide?.thumbnail[1080]}
                  alt={slide.title}
                  className="slide-image"
                />
              )}
              <div className="slide-content">
                <h2>{slide.title}</h2>
                <p>{slide.description}</p>
                {/* <button className="play-button">Play</button> */}
                <button className="play-button">
                  <FaPlay className="play-icon" />
                  <span
                    className="play-text"
                    style={{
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
