import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider } from "styled-components";
import { theme } from "./styles/theme";
import VodCategoriesItem from "./features/vod/VodCategoriesItem";
import LiveCategories from "./features/live/LiveCategories";
import VodCategories from "./features/vod/VodCategories";
import Home from "./features/homepage/Home";
import { loader } from "./features/homepage/loader";
import HomeSkeleton from "./features/homepage/HomeSkeleton";
import AuroraBackdrop from "./ui/AuroraBackdrop";
import GlobalStyles from "./styles/GlobalStyles";
import AppLayout from "./ui/AppLayout";
import LiveChannels from "./features/live/LiveChannels";
import Error from "./ui/Error";
import NotFound from "./ui/NotFound";
import SearchedItemBox from "./features/SearchBar/SearchedItemBox";
import SeriesSeasonsList from "./features/series/SeriesSeasonsList";
import SeriesSeasonEpisodesList from "./features/series/SeriesSeasonEpisodesList";
import PlayerSkeleton from "./ui/PlayerSkeleton";
import MyList from "./features/mylist/MyList";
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
        errorElement: <Error />,
      },
      {
        path: "/search",
        element: <SearchedItemBox />,
        errorElement: <Error />,
      },
      {
        path: "/my-list",
        element: <MyList />,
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
        element: <VodCategories />,
        errorElement: <Error />,
      },
      {
        path: "/vod/categories/:categoryId",
        element: <VodCategoriesItem />,
        errorElement: <Error />,
      },
      {
        path: "/series/:seriesName",
        element: <SeriesSeasonsList />,
        errorElement: <Error />,
      },
      {
        path: "/series/:seriesName/:seasonNo",
        element: <SeriesSeasonEpisodesList />,
        errorElement: <Error />,
      },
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
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <ReactQueryDevtools initialIsOpen={false} />
        <GlobalStyles />
        <AuroraBackdrop />
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
