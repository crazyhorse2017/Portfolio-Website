import { Copy } from "lucide-react";
import { useCallback, useState, type FormEvent } from "react";
import FocusBands from "../components/FocusBands";
import MdxBody from "../components/MdxBody";
import SEO from "../components/SEO";
import SectionRenderer from "../components/SectionRenderer";
import SocialLogo from "../components/icons/SocialIcons";
import Modal from "../components/ui/Modal";
import Toast from "../components/ui/Toast";
import { ContactBody, contactPage } from "../content";

type FormFields = { name: string; email: string; subject: string; message: string };
type FieldErrors = Partial<Record<keyof FormFields, string>>;
const initialForm: FormFields = { name: "", email: "", subject: "", message: "" };

function buildTallyEmbedUrl(rawUrl: string | undefined, transparentBackground: boolean): string {
  const trimmed = typeof rawUrl === "string" ? rawUrl.trim() : "";
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.endsWith("tally.so") && parsed.pathname.startsWith("/r/")) {
      parsed.pathname = parsed.pathname.replace(/^\/r\//, "/embed/");
    }
    parsed.searchParams.set("alignLeft", "1");
    parsed.searchParams.set("hideTitle", "1");
    if (transparentBackground) {
      parsed.searchParams.set("transparentBackground", "1");
    }
    parsed.searchParams.set("dynamicHeight", "1");
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

export default function Contact() {
  const customForm = contactPage.customForm ?? ({} as typeof contactPage.customForm);
  const tally = contactPage.tally ?? ({} as typeof contactPage.tally);
  const formMode = contactPage.formMode || "custom";
  const socials = contactPage.socials ?? [];
  const email = contactPage.email;

  const [values, setValues] = useState(initialForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ kind: "success" | "error"; text: string } | null>(
    null,
  );
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [toast, setToast] = useState("");
  const [copyError, setCopyError] = useState("");
  const closeModal = useCallback(() => setShowDraftModal(false), []);

  function update(field: keyof FormFields, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitStatus(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    if (!values.name.trim()) nextErrors.name = "Add your name.";
    if (!values.email.trim()) nextErrors.email = "Add your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      nextErrors.email = "Enter an email address in the usual format.";
    }
    if (!values.message.trim()) nextErrors.message = "Add a short note about the project.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const endpoint = customForm.endpointUrl?.trim();
    if (!endpoint) {
      setCopyError("");
      setShowDraftModal(true);
      return;
    }

    setSubmitting(true);
    setSubmitStatus(null);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(values),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setValues(initialForm);
      setSubmitStatus({
        kind: "success",
        text: customForm.successMessage || "Thanks for reaching out.",
      });
    } catch {
      setSubmitStatus({
        kind: "error",
        text: "Could not send right now. You can copy your draft or reach out via the icons above.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function copyDraft() {
    const draft = [
      `From: ${values.name} <${values.email}>`,
      values.subject && `Subject: ${values.subject}`,
      "",
      values.message,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(draft);
      setToast("Draft copied to clipboard");
      window.setTimeout(() => setToast(""), 3000);
    } catch {
      setCopyError(
        "Clipboard access is unavailable here. You can still select and copy the text in the form.",
      );
    }
  }

  const tallyEmbedUrl = buildTallyEmbedUrl(tally?.url, tally?.transparentBackground !== false);

  return (
    <>
      <SEO
        title={contactPage.seoTitle}
        description={contactPage.seoDescription}
        path="/contact"
      />

      {contactPage.showHeader !== false && (contactPage.heading || contactPage.intro) && (
        <section className="page-header shell contact-narrow">
          {contactPage.heading && <h1>{contactPage.heading}</h1>}
          {contactPage.intro && <p className="page-deck">{contactPage.intro}</p>}
        </section>
      )}

      <section className="contact-modern shell contact-narrow">
        {/* 8 Official SVG Platform Logos */}
        <nav className="social-logo-grid" aria-label="Social platforms and email">
          {socials.map((item) => {
            const href =
              item.platform === "email" && email
                ? `mailto:${email}`
                : item.url || "";
            const isMailto = href.startsWith("mailto:");
            return (
              <a
                key={`${item.platform}-${item.label}`}
                className="glass-panel social-logo-tile"
                href={href}
                target={isMailto ? undefined : "_blank"}
                rel={isMailto ? undefined : "noreferrer"}
                aria-label={item.label}
                title={item.label}
              >
                <SocialLogo platform={item.platform} />
              </a>
            );
          })}
        </nav>

        {/* Contact Form / Tally Embed / Tally Link (clean open layout, glass inputs) */}
        <div className="contact-form-wrap">
          {formMode === "tally-embed" && (
            <div className="tally-panel">
              {tallyEmbedUrl ? (
                <>
                  <iframe
                    src={tallyEmbedUrl}
                    title={tally.linkHeading || "Contact form"}
                    className="tally-embed-frame"
                    style={{ height: `${tally.embedHeight || 560}px` }}
                    loading="lazy"
                  />
                  <div className="tally-fallback-row">
                    <a className="inline-link" href={tally.url} target="_blank" rel="noreferrer">
                      {tally.linkButtonLabel || "Open form in a new tab"}
                    </a>
                  </div>
                </>
              ) : (
                <div className="tally-empty-notice">
                  <h2>Tally URL not configured yet</h2>
                  <p>
                    Paste your Tally form link into <strong>Contact page → Tally form settings</strong>{" "}
                    in Pages CMS (<code>content/pages/contact.mdx</code>).
                  </p>
                </div>
              )}
            </div>
          )}

          {formMode === "tally-link" && (
            <div className="tally-link-card">
              <h2>{tally.linkHeading || "Send a project brief"}</h2>
              {tally.linkDescription && <p>{tally.linkDescription}</p>}
              {tally.url ? (
                <a className="btn-modern" href={tally.url} target="_blank" rel="noreferrer">
                  {tally.linkButtonLabel || "Open Tally form"}
                </a>
              ) : (
                <p className="field-error">
                  Add your Tally URL in Pages CMS (<code>content/pages/contact.mdx</code>).
                </p>
              )}
            </div>
          )}

          {formMode === "custom" && (
            <form className="contact-form" onSubmit={submit} noValidate>
              <div className="form-row">
                <Field
                  label={customForm.nameLabel || "Name"}
                  name="name"
                  value={values.name}
                  error={errors.name}
                  onChange={(value) => update("name", value)}
                  autoComplete="name"
                  required
                />
                <Field
                  label={customForm.emailLabel || "Email"}
                  name="email"
                  type="email"
                  value={values.email}
                  error={errors.email}
                  onChange={(value) => update("email", value)}
                  autoComplete="email"
                  required
                />
              </div>

              <Field
                label={customForm.subjectLabel || "Subject"}
                name="subject"
                value={values.subject}
                onChange={(value) => update("subject", value)}
              />

              <label className="form-field">
                <span className="field-label">
                  {customForm.messageLabel || "Message"} <span aria-hidden="true">*</span>
                </span>
                <textarea
                  name="message"
                  rows={6}
                  required
                  value={values.message}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "message-error" : undefined}
                  onChange={(event) => update("message", event.target.value)}
                />
                {errors.message && (
                  <span className="field-error" id="message-error">
                    {errors.message}
                  </span>
                )}
              </label>

              {submitStatus && (
                <p
                  className={submitStatus.kind === "error" ? "field-error" : "form-success"}
                  role="status"
                >
                  {submitStatus.text}
                </p>
              )}

              <div className="form-submit-row">
                <button className="btn-modern" type="submit" disabled={submitting}>
                  {submitting ? "Sending…" : customForm.submitLabel || "Send message"}
                </button>
                {customForm.requiredNote && (
                  <span className="form-note">{customForm.requiredNote}</span>
                )}
              </div>
            </form>
          )}
        </div>
      </section>

      <FocusBands items={contactPage.highlights} ariaLabel="Focus sections" />

      <SectionRenderer sections={contactPage.sections} narrow />

      <div className="shell contact-narrow page-mdx-wrap">
        <MdxBody Component={ContactBody} />
      </div>

      {showDraftModal && (
        <Modal
          title={customForm.unconnectedTitle || "Direct email delivery isn't wired yet."}
          onClose={closeModal}
        >
          <p className="modal-copy">{customForm.unconnectedMessage}</p>
          <div className="modal-actions">
            <button className="btn-modern" type="button" onClick={copyDraft}>
              <Copy size={15} aria-hidden="true" /> Copy draft
            </button>
            <button className="btn-outline" type="button" onClick={closeModal}>
              Back to form
            </button>
          </div>
          {copyError && (
            <p className="field-error" role="status">
              {copyError}
            </p>
          )}
        </Modal>
      )}

      <Toast message={toast} />
    </>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  required = false,
}: {
  label: string;
  name: keyof FormFields;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  const errorId = `${name}-error`;
  return (
    <label className="form-field">
      <span className="field-label">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </span>
      <input
        type={type}
        name={name}
        autoComplete={autoComplete}
        required={required}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <span className="field-error" id={errorId}>
          {error}
        </span>
      )}
    </label>
  );
}
