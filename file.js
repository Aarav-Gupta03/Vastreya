import React, { useState } from "react";

function App() {

  const [text, setText] = useState("Hello World");
  const [color, setColor] = useState("black");
  const [style, setStyle] = useState("italic");
  const [size, setSize] = useState("20px");

  const changeText = () => {
    setText("Welcome to Desikan's World");
    setColor("blue");
    setStyle("oblique");
    setSize("40px");
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      
      <h1
        style={{
          color: color,
          fontStyle: style,
          fontSize: size
        }}
      >
        {text}
      </h1>

      <button onClick={changeText}>
        Change Text
      </button>

    </div>
  );
}

export default App;