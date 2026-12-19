import { CollectionSkeleton, DetailsSkeleton } from "./ui/PageSkeletons";
import { useEffect } from "react";
import { installRemote } from "./navigation/remote";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider } from "styled-components";
import { theme } from "./styles/theme";
import VodCategoriesItem from "./features/vod/VodCategoriesItem";
import LiveCategories from "./features/live/LiveCategories";
import Home from "./features/homepage/Home";
import { loader } from "./features/homepage/loader";
import HomeSkeleton from "./features/homepage/HomeSkeleton";

import GlobalStyles from "./styles/GlobalStyles";
import AppLayout from "./ui/AppLayout";
import LiveChannels from "./features/live/LiveChannels";
import Error from "./ui/Error";
import NotFound from "./ui/NotFound";
import SearchedItemBox from "./features/SearchBar/SearchedItemBox";
import PlayerSkeleton from "./ui/PlayerSkeleton";
import History from "./features/mylist/History";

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

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <Error />,
    children: [
      {
        path: "/",
        element: <Home />,
        hydrateFallbackElement: <HomeSkeleton />,
        loader,
        shouldRevalidate: ({ currentUrl, nextUrl, defaultShouldRevalidate }) =>
          currentUrl.search === nextUrl.search && defaultShouldRevalidate,
        errorElement: <Error />,
      },
      {
        path: "/search",
        element: <SearchedItemBox />,
        errorElement: <Error />,
      },
      {
        path: "/my-list",
        hydrateFallbackElement: <CollectionSkeleton />,
        lazy: () => import("./features/mylist/MyList").then((m) => ({ Component: m.default })),
        errorElement: <Error />,
      },
      {
        path: "/history",
        element: <History />,
        errorElement: <Error />,
      },
      {
        path: "/live/categories",
        element: <LiveCategories />,
        errorElement: <Error />,
      },
      {
        path: "/live/categories/:categoryId",
        element: <LiveChannels />,
        errorElement: <Error />,
      },
      {
        path: "/vod/categories",
        hydrateFallbackElement: <CollectionSkeleton browse />,
        lazy: () => import("./features/vod/VodCategories").then((m) => ({ Component: m.default })),
        errorElement: <Error />,
      },
      {
        path: "/vod/categories/:categoryId",
        element: <VodCategoriesItem />,
        errorElement: <Error />,
      },
      {
        path: "/series/:seriesName",
        hydrateFallbackElement: <DetailsSkeleton series />,
        lazy: () => import("./features/series/SeriesSeasonsList").then((m) => ({ Component: m.default })),
        errorElement: <Error />,
      },
      {
        path: "/series/:seriesName/:seasonNo",
        hydrateFallbackElement: <DetailsSkeleton series />,
        lazy: () => import("./features/series/SeriesSeasonsList").then((m) => ({ Component: m.default })),
        errorElement: <Error />,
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
    errorElement: <Error />,
  },
  {
    path: "/movie/play/:movieName",
    hydrateFallbackElement: <PlayerSkeleton />,
    lazy: () => import("./features/vod/VodPlayer").then((m) => ({ Component: m.default })),
    errorElement: <Error />,
  },
  {
    path: "/series/:seriesName/:seasonNo/play/:episodeNo",
    hydrateFallbackElement: <PlayerSkeleton />,
    lazy: () => import("./features/series/SeriesPlayer").then((m) => ({ Component: m.default })),
    errorElement: <Error />,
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
