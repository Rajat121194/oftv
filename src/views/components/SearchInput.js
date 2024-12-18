import React, { useEffect } from "react";
import { colors } from "../../constants";
import logoImage from "../../assets/images/oftv-logo-white.png"; // Assuming you have a logo image in your assets folder

function SearchInput({
  inputRef,
  isFocused,
  clearSearchFocused,
  onSubmit,
  onClick,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(inputRef.current.value);
  };

  // Focus the input if it should be focused
  useEffect(() => {
    if (isFocused) {
      inputRef.current?.focus(); // Ensure the input gets focused
    }
  }, [isFocused]);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        // gap: "1vw",
      }}
    >
      {/* <IoMdClose
        size={clearSearchFocused ? 28 : 22}
        color={clearSearchFocused ? colors.primary : "#fff"}
        onClick={() => onClick(1)}
      /> */}

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", alignItems: "center" }}
      >
        <input
          ref={inputRef}
          style={{
            backgroundColor: "#000",
            borderRadius: 20,
            color: "#fff",
            width: "80vw",
            height: 50,
            paddingLeft: 20,
            paddingRight: 20,
            fontSize: "2vw",
            marginTop: "30px",
            border: isFocused ? `2px solid ${colors.primary}` : "none", // Highlight the input when focused
          }}
          placeholder="Search.."
        />
        {/* Logo container */}
        <div style={{ marginLeft: "10px" }}>
          <img
            src={logoImage}
            alt="Logo"
            style={{
              width: "200px",
              height: "100px",
              cursor: "pointer",
            }}
          />
        </div>
      </form>
    </div>
  );
}

export default SearchInput;
