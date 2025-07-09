import React from 'react';

function AnimatedButton({ color, children, onClick, className }) {
  const [active, setActive] = React.useState(false);

  let activeClass = "";
  let normalClass = "";
  if (color === "green") {
    // Bright green, white text, no transparency
    activeClass = "border-2 border-[#7ED321] bg-[#7ED321] text-white shadow-green-300/40 scale-105";
    normalClass = "border-2 border-transparent bg-[#7ED321] text-white shadow-2xl hover:scale-105 hover:shadow-green-300/20 min-w-64";
  } else if (color === "blue") {
    // Solid blue, white text, same min width as green
    activeClass = "border-2 border-blue-500 bg-blue-600 text-white shadow-blue-300/40 scale-105";
    normalClass = "border-2 border-transparent bg-blue-600 text-white shadow-2xl hover:scale-105 hover:shadow-blue-300/20 min-w-64";
  } else {
    // fallback
    activeClass = "border-2 border-gray-400 bg-gray-600/20 text-gray-400";
    normalClass = "border-2 border-transparent bg-gray-400 text-white";
  }

  return (
    <button
      className={
        (active ? activeClass : normalClass) +
        " font-bold py-3 px-8 rounded-xl text-base transition-all duration-150 whitespace-nowrap " +
        (className || "")
      }
      style={{ outline: active ? "none" : undefined }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      onMouseLeave={() => setActive(false)}
      onTouchStart={() => setActive(true)}
      onTouchEnd={() => setActive(false)}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default AnimatedButton; 