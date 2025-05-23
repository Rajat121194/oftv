import React, { useEffect, useState } from "react";
import { colors } from "../../../constants";
import logoImage from "../../../assets/images/oftv-logo-white.png"; // Assuming you have a logo image in your assets folder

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

  // Focus or blur the input based on `primaryMenu` and `isFocused`
  useEffect(() => {
    if (isFocused) {
      inputRef.current?.focus(); // Focus the input if `isFocused` is true
    } else if (primaryMenu !== "Search") {
      inputRef.current?.blur(); // Blur the input if `primaryMenu` is not "Search"
    }
  }, [isFocused, primaryMenu,inputRef]);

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
            backgroundColor: "#2e2e2e",
            borderRadius: 10,
            color: "#fff",
            width: "70vw",
            height: 40,
            paddingLeft: 80,
            paddingRight: 20,
            fontSize: "2vw",
            border: `2px solid ${
              isFocused || inputValue.length > 0
                ? colors.primary
                : "transparent"
            }`,
            cursor: primaryMenu === "Search" ? "text" : "default",
          }}
          placeholder="Search.."
          placeholderStyle={{
            color: "white",
          }}
          disabled={primaryMenu !== "Search" && !isFocused} // Disable input if `primaryMenu` is not "Search" and `isFocused` is false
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
