import { NavLink } from "react-router-dom";
import { PiHouse, PiTelevision, PiSquaresFour, PiHeart } from "react-icons/pi";
import Search from "./Search";
import Expiry from "./Expiry";

export default function TvNavigation({ toggleLayout }) {
  return (
    <header data-tv-nav>
      <img src="/icons/icon-192.webp" alt="Same Server" />
      <nav aria-label="Primary navigation">
        <Search />
        <NavLink viewTransition to="/" end>
          <PiHouse />
          Home
        </NavLink>
        <NavLink viewTransition to="/live/categories">
          <PiTelevision />
          Live TV
        </NavLink>
        <NavLink viewTransition to="/vod/categories">
          <PiSquaresFour />
          Browse
        </NavLink>
        <NavLink viewTransition to="/my-list">
          <PiHeart />
          My List
        </NavLink>
        <Expiry tv toggleLayout={toggleLayout} />
      </nav>
    </header>
  );
}
