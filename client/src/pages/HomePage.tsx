import Seo from "@/components/seo/Seo";
import Hero from "@/sections/home/Hero";
import Manifesto from "@/sections/home/Manifesto";
import Chapters from "@/sections/home/Chapters";
import JoinCall from "@/sections/home/JoinCall";

export default function HomePage() {
  return (
    <>
      <Seo />
      <Hero />
      <Manifesto />
      <Chapters />
      <JoinCall />
    </>
  );
}
