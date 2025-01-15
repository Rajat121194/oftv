// App.js or the main entry point of your application
import React from "react";
import { DrawerProvider } from "./context/DrawerContext";
import Routing from "../src/routing/index";
import { MemoryRouter } from "react-router-dom"; // Import MemoryRouter

function App() {
  return (
    <DrawerProvider>
      <MemoryRouter>
        <Routing />
      </MemoryRouter>
    </DrawerProvider>
  );
}

export default App;
