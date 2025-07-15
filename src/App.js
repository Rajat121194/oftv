// App.js or the main entry point of your application
import React from "react";
import { DrawerProvider } from "./context/DrawerContext";
import Routing from "../src/routing/index";
import { MemoryRouter } from "react-router-dom"; // Import MemoryRouter
import { WebOsProvider } from "./context/WebOsContext";

function App() {
  return (
    <DrawerProvider>
      <WebOsProvider>

      <MemoryRouter>
        <Routing />
      </MemoryRouter>
      </WebOsProvider>
    </DrawerProvider>
  );
}

export default App;
