"use client";

import React from "react";
import Image from "next/image";
import Header from "./Header";

const HeroSection = () => {
  return (
    <section className="text-center py-12 md:py-16 px-4 relative overflow-hidden min-h-[500px] md:min-h-[600px]">
      {/* Background Elements untuk Hero Section */}


      {/* Content */}
      <div className="relative z-20">
        <div className="w-40 md:w-48 h-auto mx-auto mb-4">
          <Header />
        </div>
        <p className="text-base md:text-lg text-primary-dark/80 dark:text-gray-200 max-w-2xl mx-auto mb-6 md:mb-8 leading-relaxed px-4">
          Konversi teks menjadi audio menggunakan XTTS-v2 yang dirancang untuk memproduksi materi audio berbahasa Inggris berdurasi 25 hingga 35 menit.
        </p>
        <button
          onClick={() =>
            document
              .getElementById("how-it-works-section")
              ?.scrollIntoView({ behavior: "smooth" })
          }
          className="bg-primary-dark hover:bg-primary-dark/90 dark:bg-primary-light dark:hover:bg-primary-light/90 text-white dark:text-primary-dark font-semibold px-6 md:px-8 py-2.5 md:py-3 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg text-sm md:text-base"
        >
          Get Started
        </button>
      </div>
    </section>
  );
};

export default HeroSection;
