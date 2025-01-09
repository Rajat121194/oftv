import React, { createContext, useState, useContext } from "react";

const DrawerContext = createContext();

export const useDrawer = () => useContext(DrawerContext);

export const DrawerProvider = ({ children }) => {
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);

  const toggleDrawer = () => {
    setIsDrawerVisible((prev) => !prev);
  };

  return (
    <DrawerContext.Provider
      value={{ isDrawerVisible, setIsDrawerVisible, toggleDrawer }}
    >
      {children}
    </DrawerContext.Provider>
  );
};
