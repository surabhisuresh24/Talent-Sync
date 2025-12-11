import { useEffect } from "react";

declare global {
  interface Window {
    khConfig?: {
      identifier: string;
      domain: string;
      targetContainer: string;
    };
  }
}

export default function JobsSection() {
  useEffect(() => {
    // 1) Configure Keka embed
    window.khConfig = {
      identifier: "b7c30b45-224f-4360-a71f-5182eae84bde",
      domain: "https://lepl.keka.com/careers/",
      targetContainer: "#khembedjobs",
    };

    // 2) Inject Keka script only once
    const scriptId = "keka-jobs-embed-script";
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;

    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src =
        "https://lepl.keka.com/careers/api/embedjobs/js/b7c30b45-224f-4360-a71f-5182eae84bde";
      script.defer = true;
      script.async = true;
      document.body.appendChild(script);
    }

    // 3) OPTIONAL: hide footer / branding inside the embed (does NOT affect jobs list)
    const styleId = "keka-jobs-hide-footer-style";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
        #khembedjobs footer,
        #khembedjobs .jobfooter,
        #khembedjobs .keka-footer,
        #khembedjobs .poweredby {
          display: none !important;
          visibility: hidden !important;
          height: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <section
    id="jobs-section"
    className="py-20 bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-6">
        <h2 className="text-4xl lg:text-5xl font-bold text-center mb-16 text-gray-800 animate-fadeIn">
          Jobs
        </h2>

        <div className="max-w-6xl mx-auto animate-fadeInUp">
          <div className="bg-white rounded-2xl shadow-lg p-4 md:p-8">
            {/* Keka injects its UI into this div */}
            <div id="khembedjobs" />
          </div>
        </div>
      </div>
    </section>
  );
}
