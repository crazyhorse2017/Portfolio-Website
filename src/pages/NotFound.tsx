import { Link, useNavigate } from "react-router-dom";
import SEO from "../components/SEO";
import { notFoundPage } from "../content";

export default function NotFound({ title }: { title?: string }) {
  const navigate = useNavigate();

  return (
    <>
      <SEO title={notFoundPage.seoTitle} description={notFoundPage.description} />
      <section className="not-found shell">
        <h1>{title || notFoundPage.heading}</h1>
        <p className="page-deck">{notFoundPage.description}</p>
        <div className="project-links">
          <button type="button" className="btn-outline" onClick={() => navigate(-1)}>
            {notFoundPage.backLabel || "Go back"}
          </button>
          <Link className="btn-modern" to="/">
            {notFoundPage.homeLabel || "Home"}
          </Link>
        </div>
      </section>
    </>
  );
}
