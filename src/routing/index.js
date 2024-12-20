import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import VideoPlayer from "../views/pages/VideoPlayer";

import Oftv from "../views/pages/Oftv";
import Creators from "../views/pages/Creators";
import Episodes from "../views/pages/Episodes";
import Search from "../views/pages/Search";
import SplashScreen from "../views/pages/splash";

function Routing() {
  return (
    <MemoryRouter>
      <Routes>
        <Route path="/video-player" element={<VideoPlayer />} />
        <Route path="/home" element={<Oftv />} />
        <Route path="/creators" element={<Creators />} />
        <Route path="/episodes" element={<Episodes />} />
        <Route path="/search" element={<Search />} />
        <Route path="/" element={<SplashScreen />} />
      </Routes>
    </MemoryRouter>
  );
}

export default Routing;
