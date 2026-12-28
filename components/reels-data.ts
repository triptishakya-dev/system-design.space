export type Reel = {
  id: string;
  platform: "YouTube" | "Instagram" | "TikTok";
  title: string;
  creator: string;
  duration: string;
  category: "System Design" | "Interview Prep";
  url: string;
};

// Public videos found on YouTube. Engagement counts are intentionally omitted
// because public counts change and have not been sourced from a live API.
export const reels: Reel[] = [
  {
    id: "vERPiIewDVI",
    platform: "YouTube",
    title: "6 System Design Interview Questions (and How to Answer Them)",
    creator: "Beyond Binary",
    duration: "2:12",
    category: "Interview Prep",
    url: "https://www.youtube.com/watch?v=vERPiIewDVI",
  },
  {
    id: "YFqyZAEGszk",
    platform: "YouTube",
    title: "What Is System Design? Explained with Real-World Examples!",
    creator: "Intellipaat",
    duration: "1:03",
    category: "System Design",
    url: "https://www.youtube.com/watch?v=YFqyZAEGszk",
  },
  {
    id: "amAdH3hVhWo",
    platform: "YouTube",
    title: "Design YouTube Shorts in 60 Seconds",
    creator: "Ankur Nema",
    duration: "2:56",
    category: "System Design",
    url: "https://www.youtube.com/watch?v=amAdH3hVhWo",
  },
  {
    id: "G1rOthIU-uo",
    platform: "YouTube",
    title: "Redis in 100 Seconds",
    creator: "Fireship",
    duration: "2:26",
    category: "System Design",
    url: "https://www.youtube.com/watch?v=G1rOthIU-uo",
  },
];
