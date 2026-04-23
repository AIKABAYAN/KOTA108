"use client";

import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import {
  faMicrophone,
  faUpload,
  faEdit,
} from "@fortawesome/free-solid-svg-icons";

const HowItWorksSection = () => {
  const router = useRouter();
  return (
    <section
      id="how-it-works-section"
      className="py-16 px-4 relative overflow-hidden"
    >
      {/* Background Elements untuk How It Works Section */}

      {/* Top Right - Diagonal Medium */}
      <div className="absolute -top-24 -right-24 w-[600px] h-[600px] opacity-30 saturate-150 brightness-90 blur-[1.5px]">
        <Image
          src="/icons/bg-element.png"
          alt=""
          width={600}
          height={600}
          className="w-full h-full object-contain rotate-45"
          style={{ filter: "blur(0.5px)" }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10">
        <h2 className="text-3xl md:text-4xl font-bold text-primary-dark dark:text-gray-100 text-center mb-8 md:mb-12">
          Gimana Cara Kerjanya?
        </h2>
        <div className="flex flex-col md:flex-row justify-center items-start gap-8 md:gap-12 max-w-5xl mx-auto">
          {/* Step 1 - Upload Sampel Suara */}
          <div className="flex flex-col items-center text-center px-4 w-full md:max-w-xs md:flex-1">
            <div className="relative w-24 h-24 mb-4 flex items-center justify-center">
              <div className="w-20 h-20 bg-primary-dark rounded-full flex items-center justify-center">
                <FontAwesomeIcon
                  icon={faUpload}
                  className="text-white"
                  style={{ fontSize: "2.5rem" }}
                />
              </div>
              <span className="absolute top-0 right-0 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center text-lg font-bold">
                1
              </span>
            </div>
            <h3 className="text-xl font-semibold text-primary-dark dark:text-gray-100 mb-2">
              Upload Sampel Suara
            </h3>
            <p className="text-primary-dark/70 dark:text-gray-300 text-sm">
              Unggah sampel suara referensi. Sistem akan mengekstraksi karakteristik suara tersebut secara instan tanpa perlu pelatihan ulang.
            </p>
          </div>

          {/* Step 2 - Masukan Teksmu */}
          <div className="flex flex-col items-center text-center px-4 w-full md:max-w-xs md:flex-1">
            <div className="relative w-24 h-24 mb-4 flex items-center justify-center">
              <div className="w-20 h-20 bg-primary-dark rounded-full flex items-center justify-center">
                <FontAwesomeIcon
                  icon={faEdit}
                  className="text-white"
                  style={{ fontSize: "2.5rem" }}
                />
              </div>
              <span className="absolute top-0 right-0 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center text-lg font-bold">
                2
              </span>
            </div>
            <h3 className="text-xl font-semibold text-primary-dark dark:text-gray-100 mb-2">
              Masukan Teksmu
            </h3>
            <p className="text-primary-dark/70 dark:text-gray-300 text-sm">
              Masukkan naskah materi dalam Bahasa Inggris. Sistem akan memproses teks tersebut untuk disintesis menjadi audio.
            </p>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center text-center px-4 w-full md:max-w-xs md:flex-1">
            <div className="relative w-24 h-24 mb-4 flex items-center justify-center">
              <div className="w-20 h-20 bg-primary-dark rounded-full flex items-center justify-center">
                <FontAwesomeIcon
                  icon={faMicrophone}
                  className="text-white"
                  style={{ fontSize: "2.5rem" }}
                />
              </div>
              <span className="absolute top-0 right-0 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center text-lg font-bold">
                3
              </span>
            </div>
            <h3 className="text-xl font-semibold text-primary-dark dark:text-gray-100 mb-2">
              Buat Audionya
            </h3>
            <p className="text-primary-dark/70 dark:text-gray-300 text-sm">
              Sistem akan menyintesis teks menjadi audio berdasarkan sampel suara referensi dan teks yang telah diunggah.
            </p>
          </div>
        </div>
        <div className="text-center mt-8 md:mt-12">
          <button
            onClick={() => router.push("/generate")}
            className="bg-primary-dark hover:bg-primary-dark/90 dark:bg-primary-light dark:hover:bg-primary-light/90 text-white dark:text-primary-dark font-semibold px-8 py-3 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Buat Suara
          </button>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
