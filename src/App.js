// App.js or the main entry point of your application
import React from "react";
import { DrawerProvider } from "./context/DrawerContext";
import Routing from "../src/routing/index"; // Assuming your routes are in this component
import { BrowserRouter } from "react-router-dom";

function App() {
  return (
    <DrawerProvider>
      <BrowserRouter>
        <Routing />
      </BrowserRouter>
    </DrawerProvider>
  );
}

export default App;
