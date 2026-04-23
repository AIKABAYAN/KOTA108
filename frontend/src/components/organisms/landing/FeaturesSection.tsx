import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faWaveSquare,
  faBolt,
  faHeadphonesSimple,
  faMicrophone,
} from "@fortawesome/free-solid-svg-icons";

const FeaturesSection = () => {
  return (
    <section className="py-16 px-4">
      <h2 className="text-4xl font-bold text-primary-dark dark:text-gray-100 text-center mb-12">
        Dirancang untuk Narasi Panjang
      </h2>
      <div className="flex flex-col md:flex-row justify-center items-stretch gap-8 max-w-5xl mx-auto">
        {/* Feature 1 */}
        <div className="bg-white/70 dark:bg-gray-700/70 backdrop-blur-md rounded-2xl shadow-lg p-6 flex flex-col items-center text-center flex-1 min-h-[200px] transition-colors duration-300">
          <FontAwesomeIcon
            icon={faMicrophone}
            className="text-primary-dark dark:text-primary-light w-12 h-12 mb-4"
            style={{ fontSize: "2.5rem" }}
          />
          <h3 className="text-xl font-semibold text-primary-dark dark:text-gray-100 mb-2">
            Long-Duration TTS
          </h3>
          <p className="text-primary-dark/70 dark:text-gray-300 text-sm">
            Mendukung konversi naskah teks menjadi audio berdurasi panjang, mencapai 25 hingga 35 menit dalam satu kali proses.
          </p>
        </div>

        {/* Feature 2 */}
        <div className="bg-white/70 dark:bg-gray-700/70 backdrop-blur-md rounded-2xl shadow-lg p-6 flex flex-col items-center text-center flex-1 min-h-[200px] transition-colors duration-300">
          <FontAwesomeIcon
            icon={faBolt}
            className="text-primary-dark dark:text-primary-light w-12 h-12 mb-4"
            style={{ fontSize: "2.5rem" }}
          />
          <h3 className="text-xl font-semibold text-primary-dark dark:text-gray-100 mb-2">
            Zero-Shot Voice Cloning
          </h3>
          <p className="text-primary-dark/70 dark:text-gray-300 text-sm">
            Mampu menggunakan dan meniru suara target hanya dari sampel audio referensi berdurasi singkat.
          </p>
        </div>

        {/* Feature 3 */}
        <div className="bg-white/70 dark:bg-gray-700/70 backdrop-blur-md rounded-2xl shadow-lg p-6 flex flex-col items-center text-center flex-1 min-h-[200px] transition-colors duration-300">
          <FontAwesomeIcon
            icon={faHeadphonesSimple}
            className="text-primary-dark dark:text-primary-light w-12 h-12 mb-4"
            style={{ fontSize: "2.5rem" }}
          />
          <h3 className="text-xl font-semibold text-primary-dark dark:text-gray-100 mb-2">
            Continuous Audio Output
          </h3>
          <p className="text-primary-dark/70 dark:text-gray-300 text-sm">
            Menghasilkan keluaran berupa satu berkas audio yang utuh dan bersambung dari awal hingga akhir naskah.
          </p>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
