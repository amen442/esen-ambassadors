import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter } from "react-router-dom";
import RootLayout from "@/components/layout/RootLayout";
import PageLoader from "@/components/loaders/PageLoader";
import HomePage from "@/pages/HomePage";

// Secondary pages are code-split: the home page (and its 3D portal) loads first.
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const TeamPage = lazy(() => import("@/pages/TeamPage"));
const MemberPage = lazy(() => import("@/pages/MemberPage"));
const ExperiencesPage = lazy(() => import("@/pages/ExperiencesPage"));
const EventPage = lazy(() => import("@/pages/EventPage"));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage"));
const ProjectPage = lazy(() => import("@/pages/ProjectPage"));
const ImpactPage = lazy(() => import("@/pages/ImpactPage"));
const JournalPage = lazy(() => import("@/pages/JournalPage"));
const ArticlePage = lazy(() => import("@/pages/ArticlePage"));
const PartnersPage = lazy(() => import("@/pages/PartnersPage"));
const JoinPage = lazy(() => import("@/pages/JoinPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

const page = (node: ReactNode) => <Suspense fallback={<PageLoader />}>{node}</Suspense>;

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "about", element: page(<AboutPage />) },
      { path: "team", element: page(<TeamPage />) },
      { path: "team/:slug", element: page(<MemberPage />) },
      { path: "experiences", element: page(<ExperiencesPage />) },
      { path: "experiences/:slug", element: page(<EventPage />) },
      { path: "projects", element: page(<ProjectsPage />) },
      { path: "projects/:slug", element: page(<ProjectPage />) },
      { path: "impact", element: page(<ImpactPage />) },
      { path: "journal", element: page(<JournalPage />) },
      { path: "journal/:slug", element: page(<ArticlePage />) },
      { path: "partners", element: page(<PartnersPage />) },
      { path: "join", element: page(<JoinPage />) },
      { path: "contact", element: page(<ContactPage />) },
      { path: "*", element: page(<NotFoundPage />) },
    ],
  },
]);
