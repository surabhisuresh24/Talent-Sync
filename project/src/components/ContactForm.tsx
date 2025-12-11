import { useState } from "react";
import { api } from "../lib/api";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    email: "",
    resume: null as File | null,
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(null);
    setError(null);

    try {
      let resumeUrl: string | undefined;

      // Upload resume if given
      if (formData.resume) {
        const uploadRes = await api.upload(formData.resume);
        resumeUrl = uploadRes.url;
      }

      // Save to backend (NO MESSAGE)
      await api.cms.submitContact({
        name: formData.name,
        email: formData.email,
        phone: formData.contact,
        resume_url: resumeUrl,
      });

      setSuccess("Thank you! Your details have been submitted.");
      setFormData({
        name: "",
        contact: "",
        email: "",
        resume: null,
      });
    } catch (err: any) {
      console.error(err);
      setError("Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, resume: e.target.files[0] });
    }
  };

  return (
    <section
      id="join"
      className="py-16 md:py-20 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #1e3a5f 0%, #2d5a8c 50%, #1e3a5f 100%)",
      }}
    >
      {/* soft glow background */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 50%, rgba(100, 200, 255, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(100, 200, 255, 0.2) 0%, transparent 50%)",
        }}
      />

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex justify-center">
          <div
            className="
              rounded-3xl overflow-hidden shadow-2xl relative
              w-full max-w-md md:max-w-6xl
            "
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <div className="flex flex-col lg:flex-row items-stretch">
              {/* IMAGE BLOCK – bottom on mobile, left on desktop */}
              <div className="order-2 lg:order-1 lg:w-[45%] relative flex items-end justify-center mt-6 lg:mt-0">
                <img
                  src="/callback.png"
                  alt="Join Us"
                  className="w-56 md:w-72 lg:w-full max-w-xs lg:max-w-[450px] object-contain"
                  style={{ objectPosition: "bottom center" }}
                />
              </div>

              {/* FORM BLOCK */}
              <div className="order-1 lg:order-2 lg:w-[55%] p-6 sm:p-8 lg:p-12 flex flex-col justify-center">
                {/* Heading */}
                <div className="mb-6 sm:mb-8">
                  <p className="text-gray-300 text-sm sm:text-base mb-1">
                    Join
                  </p>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl text-white leading-snug">
                    India&apos;s <span className="font-bold">No.1</span>
                    <br />
                    Commerce Institute
                  </h2>
                  {/* New line as requested */}
                  <p className="text-gray-200 text-xs sm:text-sm mt-2 max-w-md">
                    If you haven&apos;t come across a role that fits your
                    profile, please reach out to us,we&apos;re here to help.
                  </p>
                </div>

                {/* Alerts */}
                {success && (
                  <div className="mb-4 text-xs sm:text-sm rounded-md bg-green-50 text-green-700 px-4 py-2 border border-green-200">
                    {success}
                  </div>
                )}
                {error && (
                  <div className="mb-4 text-xs sm:text-sm rounded-md bg-red-50 text-red-700 px-4 py-2 border border-red-200">
                    {error}
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                  <input
                    type="text"
                    placeholder="Your Name."
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 sm:px-5 py-3 rounded-lg text-white placeholder-gray-300 text-sm sm:text-base"
                    style={{
                      background: "rgba(30, 58, 95, 0.6)",
                      border: "1px solid rgba(255, 255, 255, 0.15)",
                    }}
                    required
                  />

                  <input
                    type="tel"
                    placeholder="Contact No."
                    value={formData.contact}
                    onChange={(e) =>
                      setFormData({ ...formData, contact: e.target.value })
                    }
                    className="w-full px-4 sm:px-5 py-3 rounded-lg text-white placeholder-gray-300 text-sm sm:text-base"
                    style={{
                      background: "rgba(30, 58, 95, 0.6)",
                      border: "1px solid rgba(255, 255, 255, 0.15)",
                    }}
                    required
                  />

                  <input
                    type="email"
                    placeholder="Email ID."
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full px-4 sm:px-5 py-3 rounded-lg text-white placeholder-gray-300 text-sm sm:text-base"
                    style={{
                      background: "rgba(30, 58, 95, 0.6)",
                      border: "1px solid rgba(255, 255, 255, 0.15)",
                    }}
                    required
                  />

                  {/* Resume uploader */}
                  <div className="relative">
                    <input
                      type="file"
                      id="resume"
                      onChange={handleFileChange}
                      className="hidden"
                      accept=".pdf,.doc,.docx"
                    />
                    <label
                      htmlFor="resume"
                      className="block w-full px-4 sm:px-5 py-3 rounded-lg text-gray-300 cursor-pointer text-sm sm:text-base"
                      style={{
                        background: "rgba(30, 58, 95, 0.6)",
                        border: "1px solid rgba(255, 255, 255, 0.15)",
                      }}
                    >
                      {formData.resume ? formData.resume.name : "Upload Resume"}
                    </label>
                  </div>

                  {/* Text area + submit (aligned like mockup) */}
                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end pt-1">
                    <textarea
                      placeholder="Text here"
                      className="flex-1 min-h-[70px] px-4 sm:px-5 py-3 rounded-lg text-white placeholder-gray-300 text-sm sm:text-base resize-y"
                      style={{
                        background: "rgba(30, 58, 95, 0.6)",
                        border: "1px solid rgba(255, 255, 255, 0.15)",
                      }}
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="sm:w-auto w-full px-6 sm:px-8 py-2.5 rounded-lg font-semibold text-sm sm:text-base whitespace-nowrap"
                      style={{
                        background:
                          "linear-gradient(135deg, #4fb3d4 0%, #2a8fb8 100%)",
                        color: "white",
                      }}
                    >
                      {submitting ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
