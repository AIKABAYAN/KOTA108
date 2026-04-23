"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMoon, faSun } from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../../contexts/ThemeContext";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        className="fixed top-4 right-4 z-50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-full p-3 shadow-lg border border-primary-dark/20 dark:border-gray-600/30"
        aria-label="Toggle theme"
        disabled
      >
        <FontAwesomeIcon
          icon={faMoon}
          className="text-primary-dark dark:text-primary-light w-5 h-5"
        />
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className="fixed top-4 right-4 z-50  rounded-full p-3  transition-all duration-300 transform hover:scale-110 active:scale-95 "
      aria-label="Toggle theme"
      style={{ fontSize: "1.5rem" }}
    >
      <FontAwesomeIcon
        icon={theme === "light" ? faMoon : faSun}
        className="text-primary-dark dark:text-primary-light w-5 h-5 transition-all duration-300"
      />
    </button>
  );
};

export default ThemeToggle;
