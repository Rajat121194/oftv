import React from "react";

function Loader() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100%",
      }}
    >
      <div
        style={{
          border: "4px solid rgba(0, 0, 0, 0.1)",
          borderTop: "4px solid #d32f2f",
          borderRadius: "50%",
          width: "30px",
          height: "30px",
          animation: "spin 1s ease-in-out infinite",
        }}
      ></div>
    </div>
  );
}

export default Loader;
