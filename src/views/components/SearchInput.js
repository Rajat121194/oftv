import React, { useEffect, useState } from "react";
import { colors } from "../../constants";
import logoImage from "../../assets/images/oftv-logo-white.png"; // Assuming you have a logo image in your assets folder

function SearchInput({
  inputRef,
  isFocused,
  clearSearchFocused,
  onSubmit,
  onClick,
  primaryMenu,
}) {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(inputRef.current.value);
  };

  const handleChange = (e) => {
    setInputValue(e.target.value); // Track the input value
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
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", alignItems: "center" }}
      >
        <input
          ref={inputRef}
          value={inputValue}
          onChange={handleChange}
          style={{
            backgroundColor: "#555",
            borderRadius: 10,
            color: "#fff",
            width: "70vw",
            height: 40,
            paddingLeft: 80,
            paddingRight: 20,
            fontSize: "2vw",
            border: `2px solid ${
              (isFocused && primaryMenu === "Search") || inputValue.length > 0
                ? colors.primary
                : "transparent"
            }`,
          }}
          placeholder="Search.."
          placeholderStyle={{
            color: "white",
          }}
        />

        {/* Logo container */}
        <div style={{ marginLeft: "10px" }}>
          <img
            src={logoImage}
            alt="Logo"
            style={{
              width: "100px",
              height: "50px",
              cursor: "pointer",
            }}
          />
        </div>
      </form>
    </div>
  );
}

export default SearchInput;
