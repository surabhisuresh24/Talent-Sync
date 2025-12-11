import HeroSection from './components/HeroSection';
import WhatMakesUsDifferent from './components/WhatMakesUsDifferent';
import GlimpseOfLakshya from './components/GlimpseOfLakshya';
import CoreValues from './components/CoreValues';
import MeetOurLeaders from './components/MeetOurLeaders';
import PerksAndBenefits from './components/PerksAndBenefits';
import JobsSection from './components/JobsSection';
import ContactForm from './components/ContactForm';
import LifeAtLakshya from './components/LifeAtLakshya';
import LakshyansAtWork from './components/LakshyansAtWork';
import WhatsNewSection from './components/WhatsNewSection';
import KnowMoreSection from './components/KnowMoreSection';
// import Footer from './components/Footer';

export default function CareerPage() {
  return (
    <div className="min-h-screen">
      <div
        className="relative"
        style={{
          backgroundImage: 'url(/image%20copy%20copy%20copy%20copy%20copy.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <HeroSection />
      </div>
      <WhatMakesUsDifferent />
      <GlimpseOfLakshya />
      <CoreValues />
      <MeetOurLeaders />
      <PerksAndBenefits />
      <JobsSection />
      <ContactForm />
      <LifeAtLakshya />
      <LakshyansAtWork />
      <WhatsNewSection />
      <KnowMoreSection />
      {/* <Footer /> */}
    </div>
  );
}
