// src/components/KnowMoreSection.tsx
export default function KnowMoreSection() {
  return (
    <section id="know-more-about-us" className="py-20 bg-white">
      <div className="container mx-auto px-6">
        {/* Heading */}
        <h2 className="text-[36px] sm:text-[40px] md:text-[44px] font-medium text-center mb-6 bg-gradient-to-r from-[#3ba8f3] to-[#3445b4] bg-clip-text text-transparent">
          Know More About Us
        </h2>

        {/* Description */}
        <p className="text-center text-[#444444] max-w-3xl mx-auto mb-14 leading-relaxed text-lg">
          Step into a world-class learning environment. Our modern campuses are designed to inspire,
          featuring spacious classrooms, advanced facilities, and student-friendly amenities. Take a
          glimpse into your future learning space.
        </p>

        {/* Social Icons — Instagram, YouTube, LinkedIn with Links */}
        <div className="flex justify-center gap-10 mb-6">
          {/* Instagram */}
          <a
            href="https://www.instagram.com/iiclakshya?igsh=aHJ2dWdtaTlmaWQ1"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit our Instagram"
          >
            <img
              src="/instagram.png"
              alt="Instagram"
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain hover:opacity-80 transition-opacity cursor-pointer"
            />
          </a>

          {/* YouTube */}
          <a
            href="https://youtube.com/@iiclakshyaenglish?si=_e4VwQra7P1JBVtO"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit our YouTube channel"
          >
            <img
              src="/youtube.png"
              alt="YouTube"
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain hover:opacity-80 transition-opacity cursor-pointer"
            />
          </a>

          {/* LinkedIn */}
          <a
            href="https://www.linkedin.com/company/indianinstituteofcommercelakshya/posts/?feedView=all"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit our LinkedIn page"
          >
            <img
              src="/linkedin.png"
              alt="LinkedIn"
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain hover:opacity-80 transition-opacity cursor-pointer"
            />
          </a>
        </div>

        {/* Rights Text */}
        <p className="text-center text-sm text-[#c0c4d0] mt-2">
          All rights reserved IIC Lakshya 2025
        </p>
      </div>
    </section>
  );
}
