// src/lib/api.ts
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

let authToken: string | null = localStorage.getItem("auth_token");

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    localStorage.setItem("auth_token", token);
  } else {
    localStorage.removeItem("auth_token");
  }
};

export const getAuthToken = () => authToken;

const request = async (endpoint: string, options: RequestInit = {}) => {
  const headers = new Headers(options.headers as HeadersInit);
  headers.set("Content-Type", "application/json");

  if (authToken) {
    headers.set("Authorization", `Bearer ${authToken}`);
  }

  const url = `${API_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = "Request failed";

    try {
      const data = await response.json();
      if (data && typeof data.error === "string") {
        message = data.error;
      }
    } catch {
      try {
        const text = await response.text();
        if (text) message = text;
      } catch {
        /* ignore */
      }
    }

    console.error(`API error ${response.status} on ${url}:`, message);
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
};

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    register: (email: string, password: string, role?: string) =>
      request("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, role }),
      }),
    getMe: () => request("/auth/me"),
  },

  cms: {
    getHero: () => request("/cms/hero"),
    updateHero: (data: any) =>
      request("/cms/hero", {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    getCoreValues: () => request("/cms/core-values"),
    createCoreValue: (data: any) =>
      request("/cms/core-values", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateCoreValue: (id: number, data: any) =>
      request(`/cms/core-values/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteCoreValue: (id: number) =>
      request(`/cms/core-values/${id}`, { method: "DELETE" }),

    getLeaders: () => request("/cms/leaders"),
    createLeader: (data: any) =>
      request("/cms/leaders", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateLeader: (id: number, data: any) =>
      request(`/cms/leaders/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteLeader: (id: number) =>
      request(`/cms/leaders/${id}`, { method: "DELETE" }),

    getJobs: () => request("/cms/jobs"),
    createJob: (data: any) =>
      request("/cms/jobs", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateJob: (id: number, data: any) =>
      request(`/cms/jobs/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteJob: (id: number) =>
      request(`/cms/jobs/${id}`, { method: "DELETE" }),

    // LIFE AT LAKSHYA – media items
    getLifeAtLakshya: () => request("/cms/life-at-lakshya"),
    createLifeAtLakshya: (data: any) =>
      request("/cms/life-at-lakshya", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateLifeAtLakshya: (id: number, data: any) =>
      request(`/cms/life-at-lakshya/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteLifeAtLakshya: (id: number) =>
      request(`/cms/life-at-lakshya/${id}`, { method: "DELETE" }),

    // 🔵 LIFE AT LAKSHYA INTRO (main section text + buttons)
    getLifeAtLakshyaIntro: () => request("/cms/life-at-lakshya-intro"),
    createLifeAtLakshyaIntro: (data: any) =>
      request("/cms/life-at-lakshya-intro", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateLifeAtLakshyaIntro: (id: number, data: any) =>
      request(`/cms/life-at-lakshya-intro/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    // ✅ GALLERY – full gallery media (photos + videos)
    getGalleryMedia: () => request("/cms/gallery-media"),
    createGalleryMedia: (data: any) =>
      request("/cms/gallery-media", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateGalleryMedia: (id: number, data: any) =>
      request(`/cms/gallery-media/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteGalleryMedia: (id: number) =>
      request(`/cms/gallery-media/${id}`, { method: "DELETE" }),

    getGlimpse: () => request("/cms/glimpse"),
    createGlimpse: (data: any) =>
      request("/cms/glimpse", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateGlimpse: (id: number, data: any) =>
      request(`/cms/glimpse/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteGlimpse: (id: number) =>
      request(`/cms/glimpse/${id}`, { method: "DELETE" }),

    // ✅ INTRO TEXT API FOR GLIMPSE SECTION
    getGlimpseIntro: () => request("/cms/glimpse-intro"),
    updateGlimpseIntro: (data: any) =>
      request("/cms/glimpse-intro", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    createGlimpseIntro: (data: any) =>
      request("/cms/glimpse-intro", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    getPerks: () => request("/cms/perks"),
    createPerk: (data: any) =>
      request("/cms/perks", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updatePerk: (id: number, data: any) =>
      request(`/cms/perks/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deletePerk: (id: number) =>
      request(`/cms/perks/${id}`, { method: "DELETE" }),

    getWhatMakesDifferent: () =>
      request("/cms/what-makes-different"),
    createWhatMakesDifferent: (data: any) =>
      request("/cms/what-makes-different", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateWhatMakesDifferent: (id: number, data: any) =>
      request(`/cms/what-makes-different/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteWhatMakesDifferent: (id: number) =>
      request(`/cms/what-makes-different/${id}`, { method: "DELETE" }),

    getNews: () => request("/cms/news"),
    createNews: (data: any) =>
      request("/cms/news", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateNews: (id: number, data: any) =>
      request(`/cms/news/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteNews: (id: number) =>
      request(`/cms/news/${id}`, { method: "DELETE" }),

    submitContact: (data: any) =>
      request("/cms/contact", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    getContactSubmissions: () => request("/cms/contact"),

    // ✅ CONTACT SECTION SETTINGS (image etc.)
    getContactSettings: () => request("/cms/contact-settings"),
    createContactSettings: (data: any) =>
      request("/cms/contact-settings", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateContactSettings: (id: number, data: any) =>
      request(`/cms/contact-settings/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    /* ---------- LAKSHYANS AT WORK (TESTIMONIALS) ---------- */
    getLakshyansAtWork: () => request("/cms/lakshyans-work"),
    createLakshyansAtWork: (data: any) =>
      request("/cms/lakshyans-work", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateLakshyansAtWork: (id: number, data: any) =>
      request(`/cms/lakshyans-work/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    deleteLakshyansAtWork: (id: number) =>
      request(`/cms/lakshyans-work/${id}`, { method: "DELETE" }),
  },

  jobs: {
    apply: (data: any) =>
      request("/jobs/apply", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  upload: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const headers: HeadersInit = {};
    if (authToken) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_URL}/upload`, {
      method: "POST",
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ error: "Upload failed" }));
      throw new Error(error.error || "Upload failed");
    }

    return response.json();
  },
};
