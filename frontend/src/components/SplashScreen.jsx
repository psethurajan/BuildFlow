import Logo from "./Logo";

// This is shown for a couple seconds when the app first opens.
// Just a logo + a loading bar, nothing fancy - gives the app a proper "starting up" feel
const SplashScreen = () => {
  return (
    <div className="splash-screen">
      <Logo size="large" />
      <p className="splash-tagline">Construction Project Management</p>
      <div className="loading-bar">
        <div className="loading-bar-fill"></div>
      </div>
    </div>
  );
};

export default SplashScreen;
