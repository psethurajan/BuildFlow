import { FaHardHat } from "react-icons/fa";

// Small reusable logo used in a few places (splash screen, sidebar)
// size prop just controls how big the icon/text look
const Logo = ({ size = "normal" }) => {
  return (
    <div className={`logo-mark ${size === "large" ? "logo-large" : ""}`}>
      <FaHardHat className="logo-icon" />
      <span>BuildFlow</span>
    </div>
  );
};

export default Logo;
