import React, { useEffect } from "react";
import splash from "../../../assets/images/splash-image.gif";
import { useNavigate } from "react-router-dom";
const SplashScreen = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/home");
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div style={styles.container}>
      <img src={splash} alt="Loading..." style={styles.gif} />
    </div>
  );
};

const styles = {
  container: {
    width: "100vw",
    height: "100vh",
  },
  gif: {
    width: "100vw",
    height: "100vh",
  },
  text: {
    fontSize: "3vw",
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
};

export default SplashScreen;
