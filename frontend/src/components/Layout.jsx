import { useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

// Every protected page is rendered inside this Layout so the
// sidebar + navbar stay consistent across the app.
const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} />
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}
      <div className="main-area">
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
