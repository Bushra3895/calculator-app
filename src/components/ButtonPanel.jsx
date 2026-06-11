// File: src/components/ButtonPanel.jsx
import React from "react";
import Button from "./Button";

function ButtonPanel({ handleClick }) {
  const buttons = [
    ["7", "8", "9", "/"],
    ["4", "5", "6", "*"],
    ["1", "2", "3", "-"],
    ["0", ".", "=", "+"],
    ["C"]
  ];

  return (
    <div className="button-panel">
      {buttons.map((row, i) => (
        <div key={i} className="button-row">
          {row.map((btn) => (
            <Button key={btn} value={btn} handleClick={handleClick} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default ButtonPanel;
