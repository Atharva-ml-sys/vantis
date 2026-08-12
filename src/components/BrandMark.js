"use client";

import Image from "next/image";
import logo from "../../public/brand/logo.png";

export default function BrandMark({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Back to fleet select"
      className="fixed top-6 left-6 md:top-8 md:left-8 z-[60] cursor-pointer opacity-90 hover:opacity-100 transition-opacity duration-300"
    >
      <Image
        src={logo}
        alt="Vantis"
        priority
        className="h-9 md:h-11 w-auto"
      />
    </button>
  );
}
