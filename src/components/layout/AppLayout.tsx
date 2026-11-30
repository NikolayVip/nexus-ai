import { Outlet } from 'react-router-dom';
import MobileHeader from './MobileHeader';
import ScrollToTop from './ScrollToTop';
import Sidebar from './Sidebar';
import StorageNotice from './StorageNotice';
import './layout.css';

export default function AppLayout() {
  return (
    <div className="app-layout">
      <ScrollToTop />
      <Sidebar />
      <div className="app-content">
        <MobileHeader />
        <main className="app-main">
          <StorageNotice />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
