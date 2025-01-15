import React, { useEffect, useState, useRef } from "react";
import { FaPlay } from "react-icons/fa";
import "./Slider.css";
import { useNavigate } from "react-router-dom";

const Slider = ({
  slides,
  activeSlideIndex,
  onSlideChange,
  primaryMenu,
  onClick,
}) => {
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const videoRef = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    if (activeSlideIndex !== null && primaryMenu === "Slider") {
      setVideoLoaded(false);

      const timer = setTimeout(() => {
        setVideoLoaded(true);
      }, 6000);

      return () => clearTimeout(timer);
    } else {
      setVideoLoaded(false);
    }
  }, [activeSlideIndex, primaryMenu]);

  useEffect(() => {
    if (videoRef.current && primaryMenu !== "Slider") {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [activeSlideIndex, primaryMenu]);

  useEffect(() => {
    if (slides && slides?.length > 0) {
      setIsLoading(false);
    }
  }, [slides]);

  const handleNext = () => {
    onSlideChange((prev) => (prev + 1) % slides?.length);
  };

  const handlePrev = () => {
    onSlideChange((prev) => (prev - 1 + slides?.length) % slides?.length);
  };

  const goToSlide = (index) => {
    // onSlideChange(index);
  };

  useEffect(() => {
    if (!isLoading) {
      const event = new KeyboardEvent("keydown", {
        key: "ArrowUp",
        code: "ArrowUp",
        keyCode: 38,
        bubbles: true,
      });
      document.dispatchEvent(event);
    }
  }, [isLoading]);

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
                {primaryMenu === "Slider" &&
                videoLoaded &&
                slide?.preview?.mp4 ? (
                  <video
                    ref={videoRef}
                    className="slide-video video-js vjs-default-skin"
                    autoPlay
                    loop
                    src={slide?.preview?.mp4}
                    muted
                    key={slide?.unique_id}
                  >
                    {/* <source src={slide?.preview?.mp4} type="video/mp4" /> */}
                  </video>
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
