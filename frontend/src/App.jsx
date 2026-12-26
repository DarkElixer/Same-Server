import { CollectionSkeleton, DetailsSkeleton } from "./ui/PageSkeletons";
import { useEffect } from "react";
import { installRemote } from "./navigation/remote";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider, useLocation } from "react-router-dom";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider } from "styled-components";
import { theme } from "./styles/theme";
import { startCatalogCache } from "./services/catalogCache";
import { loader } from "./features/homepage/loader";
import HomeSkeleton from "./features/homepage/HomeSkeleton";

import GlobalStyles from "./styles/GlobalStyles";
import { RouteFailure } from "./ui/Connection";
import NotFound from "./ui/NotFound";
import PlayerSkeleton from "./ui/PlayerSkeleton";

if (typeof window !== "undefined" && window.localStorage) {
  localStorage.removeItem("token");
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 24 * 60 * 60 * 1000,
      staleTime: Infinity,
      retry: 1,
      retryDelay: (attempt) =>
        Math.min(1000 * 2 ** attempt, 10000) + Math.random() * 300,
    },
  },
});

for (const key of ["title", "seriesPage", "series", "vodCategories"]) {
  queryClient.setQueryDefaults([key], { staleTime: 5 * 60 * 1000 });
}
startCatalogCache(queryClient);

// While the layout itself is loading, child fallbacks cannot render yet.
function LayoutFallback() {
  const { pathname } = useLocation();
  if (pathname === "/") return <HomeSkeleton />;
  if (pathname.startsWith("/series/")) return <DetailsSkeleton series />;
  if (pathname.startsWith("/movie/")) return <DetailsSkeleton />;
  return <CollectionSkeleton browse={pathname === "/vod/categories"} />;
}

const router = createBrowserRouter([
  {
    hydrateFallbackElement: <LayoutFallback />,
    lazy: () => import("./ui/AppLayout").then((m) => ({ Component: m.default })),
    errorElement: <RouteFailure />,
    children: [
      {
        path: "/",
        lazy: () => import("./features/homepage/Home").then((m) => ({ Component: m.default })),
        hydrateFallbackElement: <HomeSkeleton />,
        loader: ({ request }) => loader(queryClient, request.url),
        shouldRevalidate: ({ currentUrl, nextUrl, defaultShouldRevalidate }) =>
          currentUrl.search === nextUrl.search && defaultShouldRevalidate,
        errorElement: <RouteFailure />,
      },
      {
        path: "/search",
        hydrateFallbackElement: <CollectionSkeleton />,
        lazy: () => import("./features/SearchBar/SearchedItemBox").then((m) => ({ Component: m.default })),
        errorElement: <RouteFailure />,
      },
      {
        path: "/my-list",
        hydrateFallbackElement: <CollectionSkeleton />,
        lazy: () => import("./features/mylist/MyList").then((m) => ({ Component: m.default })),
        errorElement: <RouteFailure />,
      },
      {
        path: "/account",
        hydrateFallbackElement: <CollectionSkeleton />,
        lazy: () => import("./features/account/Account").then((m) => ({ Component: m.default })),
        errorElement: <RouteFailure />,
      },
      {
        path: "/history",
        hydrateFallbackElement: <CollectionSkeleton />,
        lazy: () => import("./features/mylist/History").then((m) => ({ Component: m.default })),
        errorElement: <RouteFailure />,
      },
      {
        path: "/live/categories",
        hydrateFallbackElement: <CollectionSkeleton />,
        lazy: () => import("./features/live/LiveCategories").then((m) => ({ Component: m.default })),
        errorElement: <RouteFailure />,
      },
      {
        path: "/live/categories/:categoryId",
        hydrateFallbackElement: <CollectionSkeleton />,
        lazy: () => import("./features/live/LiveChannels").then((m) => ({ Component: m.default })),
        errorElement: <RouteFailure />,
      },
      {
        path: "/vod/categories",
        hydrateFallbackElement: <CollectionSkeleton browse />,
        lazy: () => import("./features/vod/VodCategories").then((m) => ({ Component: m.default })),
        errorElement: <RouteFailure />,
      },
      {
        path: "/vod/categories/:categoryId",
        hydrateFallbackElement: <CollectionSkeleton />,
        lazy: () => import("./features/vod/VodCategoriesItem").then((m) => ({ Component: m.default })),
        errorElement: <RouteFailure />,
      },
      {
        path: "/series/:seriesName",
        hydrateFallbackElement: <DetailsSkeleton series />,
        lazy: () => import("./features/series/SeriesSeasonsList").then((m) => ({ Component: m.default })),
        errorElement: <RouteFailure />,
      },
      {
        path: "/series/:seriesName/:seasonNo",
        hydrateFallbackElement: <DetailsSkeleton series />,
        lazy: () => import("./features/series/SeriesSeasonsList").then((m) => ({ Component: m.default })),
        errorElement: <RouteFailure />,
      },
      { path: "/movie/:movieId", hydrateFallbackElement: <DetailsSkeleton />,
        lazy: () => import("./features/vod/TitleDetails").then((m) => ({ Component: m.default })) },
      { path: "*", element: <NotFound /> },
    ],
  },
  {
    path: "/live/play/:channelname",
    hydrateFallbackElement: <PlayerSkeleton />,
    lazy: () => import("./features/live/LivePlayer").then((m) => ({ Component: m.default })),
    errorElement: <RouteFailure />,
  },
  {
    path: "/movie/play/:movieName",
    hydrateFallbackElement: <PlayerSkeleton />,
    lazy: () => import("./features/vod/VodPlayer").then((m) => ({ Component: m.default })),
    errorElement: <RouteFailure />,
  },
  {
    path: "/series/:seriesName/:seasonNo/play/:episodeNo",
    hydrateFallbackElement: <PlayerSkeleton />,
    lazy: () => import("./features/series/SeriesPlayer").then((m) => ({ Component: m.default })),
    errorElement: <RouteFailure />,
  },
]);
function App() {
  useEffect(() => installRemote(router), []);
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        {import.meta.env.DEV && import.meta.env.VITE_QUERY_TOOLS === "true" && <ReactQueryDevtools initialIsOpen={false} />}
        <GlobalStyles />
          <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
