// File: src/components/Button.jsx
import React from "react";

function Button({ value, handleClick }) {
  return (
    <button className="button" onClick={() => handleClick(value)}>
      {value}
    </button>
  );
}

export default Button;
