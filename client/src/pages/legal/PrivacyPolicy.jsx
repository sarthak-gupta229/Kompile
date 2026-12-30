import LegalLayout from "./LegalLayout";

const PRIVACY_SECTIONS = [
  {
    heading: "Information We Collect",
    paragraphs: [
      "When you sign up or sign in to Kompile, we collect the information necessary to create and maintain your account and sync your coding profile.",
    ],
    bullets: [
      "Account details: username, email address, and encrypted password (or Google OAuth profile identifier).",
      "Coding platform handles: usernames you voluntarily link for LeetCode, Codeforces, CodeChef, GitHub, and similar platforms.",
      "Workspace activity: solved sheet progress, bookmarks, notes, room participation, and contest reminder preferences.",
    ],
  },
  {
    heading: "How We Use Your Information",
    paragraphs: [
      "We use your information strictly to operate, personalize, and improve Kompile.",
    ],
    bullets: [
      "Authenticate your session and protect your account against unauthorized access.",
      "Display unified coding statistics, heatmaps, and sheet completion progress.",
      "Send email verification, password reset links, and contest notifications you opt into.",
    ],
  },
  {
    heading: "Cookies & Session Storage",
    paragraphs: [
      "Kompile uses essential cookies and browser storage to keep you signed in securely and remember basic UI preferences. We do not sell your personal data to third-party advertisers.",
    ],
  },
  {
    heading: "Data Sharing & Third-Party Services",
    paragraphs: [
      "We only share data with infrastructure providers required to run Kompile (such as authentication, database hosting, and email delivery) or when fetching public statistics from coding platforms you explicitly link.",
    ],
  },
  {
    heading: "Data Security & Retention",
    paragraphs: [
      "Passwords are hashed before storage, and authenticated requests are protected over HTTPS. We retain your account data for as long as your account remains active or as needed to provide the service.",
    ],
  },
  {
    heading: "Your Rights & Contact",
    paragraphs: [
      "You may update your profile details or linked platform handles from your workspace settings at any time. If you wish to request account deletion or have privacy questions, please reach out through Kompile Contact Support.",
    ],
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalLayout
      title="Privacy Policy"
      subtitle="How Kompile collects, uses, and protects your account details, linked coding handles, and workspace activity."
      lastUpdated="December 30, 2026"
      activePage="privacy"
      sections={PRIVACY_SECTIONS}
    />
  );
}
