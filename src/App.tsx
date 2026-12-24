import { Navigate, Route, Routes } from "react-router-dom";
import SiteLayout from "./components/layout/SiteLayout";
import {
  UxUiBody,
  WebDevBody,
  customPages,
  uxUiPage,
  webDevPage,
} from "./content";
import Contact from "./pages/Contact";
import CustomPageView from "./pages/CustomPage";
import DisciplinePage from "./pages/DisciplinePage";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import PhotoGallery from "./pages/PhotoGallery";
import Practice from "./pages/Practice";
import ProjectDetail from "./pages/ProjectDetail";

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route
          path="web-dev"
          element={<DisciplinePage data={webDevPage} Body={WebDevBody} path="/web-dev" />}
        />
        <Route
          path="ux-ui"
          element={<DisciplinePage data={uxUiPage} Body={UxUiBody} path="/ux-ui" />}
        />
        <Route path="photo-editing" element={<PhotoGallery path="/photo-editing" />} />
        <Route path="gallery" element={<PhotoGallery path="/gallery" />} />
        <Route path="practice" element={<Practice />} />
        <Route path="contact" element={<Contact />} />
        <Route path="projects/:slug" element={<ProjectDetail />} />
        {customPages.map((page) => (
          <Route key={page.slug} path={page.slug} element={<CustomPageView page={page} />} />
        ))}
        {/* Clean redirects for legacy routes */}
        <Route path="projects" element={<Navigate to="/web-dev" replace />} />
        <Route path="work" element={<Navigate to="/web-dev" replace />} />
        <Route path="development" element={<Navigate to="/web-dev" replace />} />
        <Route path="design" element={<Navigate to="/ux-ui" replace />} />
        <Route path="services" element={<Navigate to="/practice" replace />} />
        <Route path="socials" element={<Navigate to="/contact" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
