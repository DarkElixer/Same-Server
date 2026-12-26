import { Shape } from "../../ui/PageSkeletons";
import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import { getAllCategories } from "../../services/apiIptv";
import { replaceSpecialChars } from "../../util/helper";
import { pill, pillOn } from "../../styles/mixins";

const Layout = styled.div`
  max-width: var(--page-max);
  margin: 2rem auto;
  & > div {
    min-width: 0;
  }
  nav {
    scrollbar-width: none;
    display: flex;
    gap: 0.8rem;
    overflow: auto;
    padding: 0.5rem var(--page-px);
  }
  nav a {
    ${pill}
    flex: none;
  }
  nav a.active {
    ${pillOn}
  }
  @media (min-width: 960px) {
    display: grid;
    grid-template-columns: 26rem minmax(0, 1fr);
    padding-left: var(--page-px);
    padding-right: max(0px, calc(var(--page-px) - 2.4rem));
    nav {
      position: sticky;
      top: 10rem;
      max-height: calc(100dvh - 12rem);
      flex-direction: column;
      padding: 0.5rem;
    }
    nav a {
      white-space: normal;
      padding-block: 1rem;
      border-radius: 2.2rem;
    }
    & > div {
      --page-px: 2.4rem;
    }
  }
`;

export default function ChannelLayout({ children, initial }) {
  const { data = [], isLoading } = useQuery({ queryKey: ["liveCategories"], queryFn: () => getAllCategories("live"), staleTime: 5 * 60 * 1000 });
  return (
    <Layout>
      <nav data-reveal={isLoading ? undefined : ""} aria-label="Channel categories">
        {isLoading && Array.from({ length: 7 }, (_, i) => (
          <Shape key={i} $height="4.4rem" style={{ flexShrink: 0, maxWidth: "22rem" }} />
        ))}
        {data
          .filter((item) => item.title !== "All")
          .map((item) => (
            <NavLink
              className={({ isActive }) =>
                isActive || initial === `${replaceSpecialChars(item.title)}-${item.id}` ? "active" : ""
              }
              ref={node => {
                if (!node?.classList.contains("active")) return;
                const nav = node.parentElement;
                const bounds = node.getBoundingClientRect();
                const area = nav.getBoundingClientRect();
                if (bounds.left < area.left || bounds.right > area.right) nav.scrollLeft += bounds.left - area.left;
                if (bounds.top < area.top || bounds.bottom > area.bottom) nav.scrollTop += bounds.top - area.top;
              }}
              key={item.id}
              to={`/live/categories/${replaceSpecialChars(item.title)}-${item.id}`}
            >
              {item.title}
            </NavLink>
          ))}
      </nav>
      <div>{children}</div>
    </Layout>
  );
}
