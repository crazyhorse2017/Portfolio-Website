import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import SEO from "../components/SEO";

export default function NotFound({ title = "That page isn’t here." }: { title?: string }) {
  const navigate = useNavigate();
  return (
    <>
      <SEO title="Page not found — Alex Rann" description="The requested page could not be found." />
      <section className="not-found page-shell">
        <span className="eyebrow">404 · Not found</span>
        <h1>{title}</h1>
        <p>The address may have changed, or the page may not exist.</p>
        <div className="not-found-actions">
          <button type="button" className="text-link text-button-link" onClick={() => navigate(-1)}><ArrowLeft size={15} /> Go back</button>
          <Link className="button button-dark" to="/">Home <ArrowUpRight size={15} /></Link>
        </div>
      </section>
    </>
  );
}
