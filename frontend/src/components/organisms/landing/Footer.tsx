import React from "react";
import Image from "next/image";

const Footer = () => {
  return (
    <footer className="py-8 px-4 text-primary-dark dark:text-gray-100 relative overflow-hidden">
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <div className="mb-4 md:mb-0 text-left">
            <h3 className="text-xl font-bold mb-1">Voice TTS</h3>
            <p className="text-sm text-primary-dark/80 dark:text-gray-300 max-w-md">
              Naraswara adalah sistem Text-to-Speech yang dirancang untuk menghasilkan luaran audio dari naskah teks berdurasi panjang. Sistem ini dikembangkan khusus untuk mendukung penyediaan materi onboarding, pemaparan teknologi, dan product knowledge berbahasa Inggris di CV Garuda Infinity Kreasindo.
            </p>
          </div>
          <div className="flex flex-col items-center md:items-end">
            <a
              href="#"
              className="text-primary-dark/80 dark:text-gray-300 hover:text-primary-dark dark:hover:text-gray-100 transition-colors duration-300 mb-2"
            >
              About
            </a>
          </div>
        </div>
        <hr className="border-t border-primary-dark/20 dark:border-gray-600/30 mb-6" />
        <div className="text-center">
          <p className="text-sm text-primary-dark/60 dark:text-gray-400">
            &copy; {new Date().getFullYear()} Voice TTS All Right Reserved
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
