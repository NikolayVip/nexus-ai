import GoalsPanel from '../features/dashboard/GoalsPanel';
import ProgressPanel from '../features/dashboard/ProgressPanel';
import SubjectsSection from '../features/dashboard/SubjectsSection';
import WelcomeHero from '../features/dashboard/WelcomeHero';
import '../features/dashboard/dashboard.css';

export default function HomePage() {
  return (
    <div className="home">
      <WelcomeHero />
      <SubjectsSection />
      <div className="home-bottom">
        <ProgressPanel />
        <GoalsPanel />
      </div>
    </div>
  );
}
