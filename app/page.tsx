import CallToAction from "./components/callToAction";
import Features from "./components/features";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Mission from "./components/Mission";
import Stats from "./components/Stats";
import Testimonials from "./components/Testimonials";


export default function HomePage() {
  return (
    <>
      <Header />

      <main>

        <Hero />

        <Features />

        <Stats />

        <Mission />

        <Testimonials />

        <CallToAction />

      </main>

      <Footer />
    </>
  );
}