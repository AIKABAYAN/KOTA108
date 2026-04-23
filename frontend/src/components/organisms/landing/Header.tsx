import Image from "next/image";

const Header = () => {
  return (
    <div className="flex flex-col items-center pt-2 pb-6">
      <div className="w-200 h-80 -mb-16 flex items-center justify-center">
        <Image
          src="/icons/logoNew.png"
          alt="Naraswara Logo"
          width={300}
          height={300}
          className="w-full h-full object-contain"
        />
      </div>

      <h1 className="text-4xl font-bold text-primary-dark dark:text-gray-100 tracking-wide transition-colors duration-300">
        Naraswara
      </h1>
    </div>
  );
};

export default Header;
