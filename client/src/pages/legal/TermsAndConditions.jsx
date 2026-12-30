import LegalLayout from "./LegalLayout";

const TERMS_SECTIONS = [
  {
    heading: "Acceptance of Terms",
    paragraphs: [
      "By accessing, signing in to, or creating an account on Kompile, you agree to be bound by these Terms & Conditions and our Privacy Policy. If you do not agree with any part of these terms, please discontinue use of the platform.",
    ],
  },
  {
    heading: "Account Registration & Security",
    paragraphs: [
      "To use personalized features such as Profile Tracker, DSA Sheets, Rooms, and Contest Reminders, you must register with accurate information and keep your credentials secure.",
    ],
    bullets: [
      "You are responsible for all activity occurring under your account.",
      "You must not share your password or attempt unauthorized access to other users' workspaces.",
      "Accounts created via Google OAuth must comply with Google's terms as well as Kompile's policies.",
    ],
  },
  {
    heading: "Permitted Use & Community Conduct",
    paragraphs: [
      "Kompile is built to help developers track coding progress, prepare for technical interviews, and collaborate in study rooms. You agree to use the platform lawfully and respectfully.",
    ],
    bullets: [
      "Do not scrape, overload, or disrupt Kompile's servers, APIs, or third-party platform integrations.",
      "Do not post abusive, spam, or misleading content in community spaces or rooms.",
      "Do not attempt to bypass access controls, rate limits, or authentication checks.",
    ],
  },
  {
    heading: "Third-Party Platforms & Content",
    paragraphs: [
      "Kompile aggregates coding statistics, contest schedules, and problem links from third-party platforms (such as LeetCode, Codeforces, CodeChef, GitHub, and others). We are not responsible for the availability, accuracy, or policies of external services.",
    ],
  },
  {
    heading: "Intellectual Property",
    paragraphs: [
      "The Kompile name, branding, interface design, and curated platform workflows remain the property of Kompile. Your personal notes, bookmarks, and profile data remain yours, and you grant Kompile permission to store and display them as needed to provide the service.",
    ],
  },
  {
    heading: "Termination & Changes",
    paragraphs: [
      "We may suspend or terminate accounts that violate these terms or compromise platform security. We may also update these Terms & Conditions from time to time; continued use of Kompile after updates constitutes acceptance of the revised terms.",
    ],
  },
];

export default function TermsAndConditions() {
  return (
    <LegalLayout
      title="Terms & Conditions"
      subtitle="Please read these terms carefully before signing in or using Kompile's coding tracker, sheets, and community features."
      lastUpdated="December 30, 2026"
      activePage="terms"
      sections={TERMS_SECTIONS}
    />
  );
}
