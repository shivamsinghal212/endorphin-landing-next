import { Instrument_Serif, Poppins } from 'next/font/google';
import Footer from '@/components/Footer';
import { resolveIdentity } from '@/components/Header';
import Finale from '@/components/home/Finale';
import Hero from '@/components/home/Hero';
import HomeHeader from '@/components/home/HomeHeader';
import HostRun from '@/components/home/HostRun';
import { Races, RunClubs } from '@/components/home/Picks';
import Pillars from '@/components/home/Pillars';
import Story from '@/components/home/Story';
import '@/components/home/home.css';
import { fetchAllClubsList, fetchClubRunPhotos } from '@/lib/clubs-list';
import { pickClubs, pickRaces, roundDown, type ListedClub } from '@/lib/home-picks';
import { fetchAllRaces } from '@/lib/races-list';

// The layout's Poppins is upright only; the headline and big numbers are bold italic.
const poppinsItalic = Poppins({ subsets: ['latin'], weight: '700', style: 'italic', variable: '--font-poppins-italic', display: 'swap' });
const instrumentSerif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--font-instrument-serif', display: 'swap', preload: false });

export default async function Home() {
  const [identity, races, clubs, runPhotos] = await Promise.all([
    resolveIdentity(),
    fetchAllRaces(),
    fetchAllClubsList<ListedClub>(),
    fetchClubRunPhotos(),
  ]);

  return (
    <main id="main-content" className={`hm ${poppinsItalic.variable} ${instrumentSerif.variable}`}>
      <div className="hero-bg">
        <HomeHeader {...identity} />
        <Hero clubs={roundDown(clubs.length, 10)} races={roundDown(races.length, 50)} />
      </div>
      <Story />
      <Pillars />
      <Races cities={pickRaces(races)} />
      <RunClubs cities={pickClubs(clubs, runPhotos)} />
      <HostRun />
      <Finale />
      <Footer />
    </main>
  );
}
