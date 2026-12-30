import Navbar from "../../components/Navbar";
import GridComponent from "../../components/GridComponent";
import { Footer } from "../../components/CompanyWiseKit/Footer";
import { MacbookScroll } from "@/components/ui/macbook-scroll";
import codolioPlatformsImg from "../../../Assets/landingPage/codolio-platforms.png";
import githubStatsHubImg from "../../../Assets/landingPage/feature1 (7).png";
import visibilityImg from "../../../Assets/landingPage/visibility.png";
import { CompanySheets } from "../../components/CompanyWiseKit/CompanySheets";
import { useNavigate } from "react-router-dom";
import { useCallback, useContext, useState } from "react";
import { motion } from "motion/react";
import { UserContext } from "../../context/UserContext.jsx";
import PoweredByChip from "../../components/chipanimation/PoweredByChip.jsx";
import LandingUserStats from "../../components/LandingPage/LandingUserStats.jsx";
import SimplifyPrepSection from "../../components/LandingPage/SimplifyPrepSection.jsx";
import ShinyText from "../../components/ShinyText.jsx";
import {
  AnimatedImage,
  FadeUpReveal,
  PagePreloader,
  SplitTextReveal,
} from "../../components/LandingPage/LandingAnimations.jsx";

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);
  const profileRoute = `/workspace/profile/${user?.username || ""}`;
  const [introReady, setIntroReady] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setIntroReady(true);
  }, []);

  return (
    <div className="bg-black text-white min-h-screen overflow-x-hidden">
      <PagePreloader onComplete={handlePreloaderComplete} />
      <Navbar />

      <GridComponent>
        <div className="pt-28 pb-4 px-6 md:px-16 flex flex-col md:flex-row items-center justify-between gap-6 min-h-[100vh]">
          {/* Left column */}
          <div className="md:w-[48%] flex flex-col items-start text-left">
            <SplitTextReveal
              as="h1"
              trigger="mount"
              ready={introReady}
              delay={0.05}
              stagger={0.07}
              className="text-5xl max-sm:text-4xl md:text-7xl font-extrabold mb-6 tracking-tight leading-[1.05]"
              segments={[
                { text: "Track, Analyze " },
                { text: "&", className: "text-orange-500" },
                { text: " Share" },
              ]}
            />

            <FadeUpReveal
              trigger="mount"
              ready={introReady}
              delay={0.32}
              className="mb-10 max-w-md"
            >
              <p className="text-white text-xl md:text-2xl font-bold leading-snug text-left">
                <ShinyText
                  text="Kompile"
                  color="#f97316"
                  shineColor="#fed7aa"
                  speed={2.5}
                  className="font-extrabold"
                />{" "}
                helps you navigate and track your coding journey to success
              </p>
            </FadeUpReveal>

            <FadeUpReveal
              trigger="mount"
              ready={introReady}
              delay={0.44}
              className="flex gap-4 flex-wrap"
            >
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="border border-gray-500 px-7 py-3 rounded-md hover:bg-gray-800 hover:border-gray-300 transition text-white font-medium text-base cursor-pointer"
                onClick={() => navigate(profileRoute)}
              >
                Profile Tracker
              </motion.button>
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group bg-orange-500 px-7 py-3 rounded-md hover:bg-orange-600 transition font-semibold text-white text-base cursor-pointer shadow-[0_0_24px_rgba(249,115,22,0.3)]"
                onClick={() => navigate("/company")}
              >
                Company-Wise Kit{" "}
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </motion.button>
            </FadeUpReveal>
          </div>

          {/* Right column — Kompile card showcase */}
          <div className="max-md:w-full md:w-[55%] flex justify-start items-center mt-8 md:mt-0 md:-mb-24 overflow-visible">
            <AnimatedImage
              src="/assets/landingPage/new_landing.png"
              alt="Kompile Card Showcase"
              trigger="mount"
              ready={introReady}
              delay={0.22}
              skeletonClassName="h-[320px] md:h-[460px] w-full max-w-[560px] rounded-2xl"
              className="h-auto w-full object-contain md:w-[1000px] md:max-w-none drop-shadow-[0_30px_80px_rgba(0,200,0,0.18)]"
            />
          </div>
        </div>
        <PoweredByChip className="w-full" />

        <div className="py-24 overflow-hidden bg-transparent">
          <div className="text-center px-6 mb-12">
            <SplitTextReveal
              as="h2"
              className="text-3xl md:text-4xl font-bold uppercase mb-2"
              segments={[
                { text: "Explore " },
                { text: "Company-Wise", className: "text-orange-500" },
                { text: " Sheets" },
              ]}
            />
            <FadeUpReveal delay={0.15}>
              <p className="text-gray-400">
                Master DSA with curated questions from top tech giants
              </p>
            </FadeUpReveal>
          </div>

          <div className="relative">
            <div className="absolute top-0 left-0 bottom-0 w-32 bg-gradient-to-r from-black via-black/50 to-transparent z-10"></div>
            <div className="absolute top-0 right-0 bottom-0 w-32 bg-gradient-to-l from-black via-black/50 to-transparent z-10"></div>

            <div className="flex w-full justify-center">
              {/* {[...companies, ...companies].map((item, index) => (
                <div
                  key={index}
                  className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-2xl min-w-[320px] hover:border-orange-500 transition-all hover:translate-y-[-5px] shadow-lg"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md">
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-bold">{item.name}</h3>
                  </div>
                  <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                    {item.desc}
                  </p>
                  <button className="text-orange-500 font-bold hover:underline text-sm uppercase tracking-wide">
                    <Link to="/company">View Sheet</Link>
                  </button>
                </div>
              ))} */}
              <CompanySheets show={false} />
            </div>
          </div>
        </div>
        {/* <ScrollVelocity
          texts={["Your Favourite Platforms", "Your Favourite Platforms"]}
          velocity={100}
          className="text-8xl font-bold text-white"
        /> */}

        <div className="bg-black w-full py-6 px-6 mb-4 relative">
          <div className="text-center mb-8">
            <SplitTextReveal
              as="h2"
              className="text-4xl md:text-5xl font-bold mb-4"
              segments={[{ text: "Your Favourite Platforms" }]}
            />
            <FadeUpReveal delay={0.15}>
              <p className="text-gray-400 text-lg">
                Streamlined in{" "}
                <span className="text-orange-500 font-semibold">Kompile</span>{" "}
                to simplify your coding journey
              </p>
            </FadeUpReveal>
          </div>

          <div className="flex justify-center">
            <AnimatedImage
              src={codolioPlatformsImg}
              alt="platforms"
              skeletonClassName="h-64 w-full max-w-2xl rounded-2xl"
              className="w-full max-w-2xl drop-shadow-[0_0_30px_rgba(249,115,22,0.1)]"
            />
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-24 from-transparent to-black pointer-events-none" />
        </div>

        <SimplifyPrepSection />
        <div className="max-sm:hidden w-full overflow-hidden pt-48 bg-black">
          <MacbookScroll
            title={<span></span>}
            src="/assets/landingPage/WorkSpace.png"
            showGradient={false}
          />
        </div>
        <div className="px-4 pt-6 sm:hidden">
          <img src="/assets/landingPage/WorkSpace.png" alt="Kompile workspace" loading="lazy" className="w-full rounded-xl" />
        </div>
        <section className="bg-transparent text-white px-6 py-24">
          <div className="max-w-7xl mx-auto">
            <div className="mb-12">
              <SplitTextReveal
                as="h2"
                className="text-4xl md:text-5xl font-bold mb-3 tracking-tight"
                segments={[
                  { text: "Your " },
                  { text: "All-in-One", className: "text-orange-500" },
                  { text: " Coding Portfolio" },
                ]}
              />

              <FadeUpReveal delay={0.18}>
                <button
                  onClick={() => navigate(profileRoute)}
                  className="group text-blue-500 hover:underline font-semibold flex items-center gap-1 cursor-pointer bg-transparent border-none p-0 text-base"
                >
                  Try Profile Tracker{" "}
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </button>
              </FadeUpReveal>
            </div>

            <LandingUserStats />
          </div>
        </section>
        <section className=" text-white px-6 py-24 w-full bg-black">
          <div className="max-w-7xl mx-auto">
            <div className="mb-12">
              <SplitTextReveal
                as="h2"
                className="text-4xl md:text-5xl font-bold mb-3 tracking-tight"
                segments={[
                  { text: "Hub for your " },
                  { text: "Projects and Dev", className: "text-orange-500" },
                  { text: " Stats" },
                ]}
              />
              <FadeUpReveal delay={0.18}>
                <a
                  href="#"
                  className="group text-blue-500 hover:underline font-semibold flex items-center gap-1"
                >
                  Try GitHub Tracker{" "}
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </FadeUpReveal>
            </div>

            <div className="flex justify-center">
              <AnimatedImage
                src={githubStatsHubImg}
                alt="github-stats-hub"
                skeletonClassName="h-[340px] w-full max-w-5xl rounded-2xl"
                className="w-full max-w-5xl max-h-[400px] rounded-2xl object-contain"
              />
            </div>
          </div>
        </section>
        <section className="bg-transparent text-white px-6 py-24">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
            <div className="md:w-1/2">
              <SplitTextReveal
                as="h2"
                className="text-5xl font-bold mb-6 tracking-tight leading-tight"
                segments={[{ text: "Never Miss a Contest" }]}
              />
              <FadeUpReveal delay={0.15}>
                <p className="text-gray-400 text-xl mb-10 leading-relaxed">
                  Track coding contests and set reminders with just one click.
                </p>
              </FadeUpReveal>
              <FadeUpReveal delay={0.25}>
                <a
                  href="/events"
                  className="group text-blue-500 hover:underline font-bold text-lg flex items-center gap-2"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/events");
                  }}
                >
                  Try Event Tracker{" "}
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </FadeUpReveal>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <div className="relative w-full max-w-[540px]">
                <div className="absolute -inset-6 bg-orange-500/10 blur-3xl rounded-full" />
                <AnimatedImage
                  src={visibilityImg}
                  alt="calendar"
                  skeletonClassName="h-[320px] w-full max-w-[540px] rounded-2xl"
                  className="relative w-full max-w-[540px] h-auto rounded-2xl drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
                />
              </div>
            </div>
          </div>
        </section>
        <Footer />
      </GridComponent>
    </div>
  );
}
