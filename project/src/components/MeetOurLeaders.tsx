// src/components/MeetOurLeaders.tsx
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronRight as ArrowRight } from "lucide-react";
import { api } from "../lib/api";

interface Leader {
  id: number;
  name: string;
  designation: string;
  department: string;
  message_title: string;
  message: string;
  image: string;
  display_order: number;
}

export default function MeetOurLeaders() {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const loadLeaders = async () => {
      try {
        const data = await api.cms.getLeaders();
        const sorted = [...data].sort(
          (a: Leader, b: Leader) =>
            (a.display_order ?? 0) - (b.display_order ?? 0)
        );
        setLeaders(sorted);
      } catch (error) {
        console.error("Failed to load leaders:", error);
      }
    };

    loadLeaders();
  }, []);

  const hasLeaders = leaders.length > 0;
  const leader = hasLeaders ? leaders[currentIndex] : null;

  const handlePrev = () => {
    if (!hasLeaders) return;
    setCurrentIndex((prev) => (prev === 0 ? leaders.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (!hasLeaders) return;
    setCurrentIndex((prev) => (prev === leaders.length - 1 ? 0 : prev + 1));
  };

  // auto-slide every 5 seconds
  useEffect(() => {
    if (!leaders.length) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) =>
        prev === leaders.length - 1 ? 0 : prev + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [leaders]);

  const titleLines =
    (leader?.message_title || "")
      .split("\n")
      .filter((line) => line.trim() !== "");

  const titleContent =
    titleLines.length > 0 ? (
      titleLines.map((line, idx) => (
        <span key={idx}>
          {line}
          {idx < titleLines.length - 1 && <br />}
        </span>
      ))
    ) : (
      <>
        Empowering you.
        <br />
        Everyday
      </>
    );

  const leaderMessage =
    leader?.message ||
    `At Lakshya, leadership is built on trust, dedication, and shared growth. Most of our leaders have been growing with us for over 15 years, shaping Lakshya's journey with their vision and commitment. They are not just guiding the institute they are the real face of Lakshya, inspiring teams and empowering every step we take toward success.`;

  const leaderName = leader?.name || "Leader Name";
  const leaderRole =
    (leader?.designation || "Designation") +
    (leader?.department ? `, ${leader.department}` : "");

  return (
    <section
      id="meetourleaders"
      className="py-16 md:py-20"
      style={{
        background:
          "linear-gradient(to right, #c8f0f2 0%, #ffffff 50%, #e8ecf8 100%)",
      }}
    >
      <div className="container mx-auto px-4 sm:px-6">
        {/* Heading */}
        <h2
          className="text-4xl md:text-5xl lg:text-6xl font-light text-center mb-10 md:mb-16 animate-fadeIn"
          style={{
            color: "#6b9fd4",
            fontWeight: 400,
            letterSpacing: "0.02em",
          }}
        >
          Meet Our Leaders
        </h2>

        <div className="max-w-6xl mx-auto">
          {/* ---------- MOBILE CARD (LIKE THE DESIGN) ---------- */}
          <div className="block lg:hidden">
            <div
              className="relative mx-auto max-w-xs sm:max-w-sm rounded-[32px] px-6 pt-7 pb-4 shadow-lg"
              style={{
                background:
                  "linear-gradient(145deg, #c2ecff 0%, #e8f6ff 40%, #ffffff 100%)",
              }}
            >
              {/* Text + message */}
              <div className="pb-4">
                {/* Message title */}
                <h3
                  className="text-xl sm:text-2xl font-bold leading-snug mb-4"
                  style={{ color: "#006691", fontWeight: 700 }}
                >
                  {titleContent}
                </h3>

                {/* Message body */}
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: "#3a4a5a", lineHeight: "1.7" }}
                >
                  {leaderMessage}
                </p>

                {/* Department row with chevron (like screenshot) */}
                <button
                  type="button"
                  className="mt-4 w-full flex items-center justify-between border-t pt-3 text-left"
                  style={{ borderColor: "rgba(148, 163, 184, 0.6)" }}
                >
                  <span
                    className="text-xs sm:text-sm font-medium"
                    style={{ color: "#005577" }}
                  >
                    {leader?.department || "Department Name"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#005577]" />
                </button>
              </div>

              {/* Leader image at bottom, overlapping a bit like design */}
              <div className="mt-4 flex justify-center">
                {leader?.image ? (
                  <img
                    src={leader.image}
                    alt={leaderName}
                    className="h-44 sm:h-52 w-auto object-contain"
                  />
                ) : (
                  <div className="h-44 sm:h-52 flex items-center justify-center text-gray-400 text-xs">
                    Leader image will appear here
                  </div>
                )}
              </div>
            </div>

            {/* Name + designation below card */}
            <div className="mt-6 text-center">
              <p
                className="text-base font-semibold"
                style={{ color: "#1a202c" }}
              >
                {leaderName}
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: "#4a5568" }}
              >
                {leaderRole}
              </p>
            </div>
          </div>

          {/* ---------- DESKTOP / LARGE VIEW ---------- */}
          <div
            className="
              hidden lg:flex
              flex-col lg:flex-row gap-0 items-stretch
              rounded-[32px] overflow-hidden shadow-lg relative
              lg:h-[420px]
            "
            style={{
              background:
                "linear-gradient(to right, #c8f0f2 0%, #ffffff 50%, #e8ecf8 100%)",
            }}
          >
            {/* LEFT IMAGE BLOCK */}
            <div className="lg:w-[45%] h-72 lg:h-full">
              <div className="h-full w-full flex items-end justify-center">
                {leader?.image ? (
                  <img
                    src={leader.image}
                    alt={leaderName}
                    className="max-h-full w-auto object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-gray-400 text-sm">
                      Leader image will appear here
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT CONTENT */}
            <div className="lg:w-[55%] flex flex-col justify-center p-12 lg:p-16">
              {/* MESSAGE TITLE */}
              <h3
                className="text-3xl lg:text-4xl font-bold leading-tight mb-6"
                style={{ color: "#006691", fontWeight: 700 }}
              >
                {titleContent}
              </h3>

              {/* MESSAGE BODY */}
              <p
                className="text-base leading-relaxed mb-8"
                style={{ color: "#4a5568", lineHeight: "1.7" }}
              >
                {leaderMessage}
              </p>

              {/* BOTTOM → NAME + DESIGNATION, DEPARTMENT */}
              <div
                className="pt-4 border-t mt-auto"
                style={{ borderColor: "#cbd5e0" }}
              >
                <p
                  className="text-lg font-semibold"
                  style={{ color: "#1a202c" }}
                >
                  {leaderName}
                </p>

                <p
                  className="text-sm mt-1"
                  style={{ color: "#4a5568" }}
                >
                  {leaderRole}
                </p>
              </div>
            </div>

            {/* SLIDER BUTTONS (DESKTOP ONLY) */}
            {hasLeaders && leaders.length > 1 && (
              <>
                <button
                  onClick={handlePrev}
                  className="
                    hidden lg:flex items-center justify-center
                    absolute left-6 top-1/2 -translate-y-1/2
                    text-white/40 hover:text-white/80
                    transition-colors duration-200
                  "
                  aria-label="Previous leader"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>

                <button
                  onClick={handleNext}
                  className="
                    hidden lg:flex items-center justify-center
                    absolute right-6 top-1/2 -translate-y-1/2
                    text-white/40 hover:text-white/80
                    transition-colors duration-200
                  "
                  aria-label="Next leader"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
