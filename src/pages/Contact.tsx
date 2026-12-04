import { ArrowUpRight, Copy } from "lucide-react";
import { useCallback, useState, type FormEvent } from "react";
import SEO from "../components/SEO";
import Modal from "../components/ui/Modal";
import Toast from "../components/ui/Toast";
import { contact } from "../data/contact";
import { site } from "../data/site";
import { socialLinks } from "../data/social";

type FormFields = { name: string; email: string; subject: string; message: string };
type FieldErrors = Partial<Record<keyof FormFields, string>>;
const initialForm: FormFields = { name: "", email: "", subject: "", message: "" };

export default function Contact() {
  const [values, setValues] = useState(initialForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState("");
  const [copyError, setCopyError] = useState("");
  const closeModal = useCallback(() => setShowModal(false), []);

  function update(field: keyof FormFields, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    if (!values.name.trim()) nextErrors.name = "Add your name.";
    if (!values.email.trim()) nextErrors.email = "Add your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) nextErrors.email = "Enter an email address in the usual format.";
    if (!values.message.trim()) nextErrors.message = "Add a short message.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setCopyError("");
    setShowModal(true);
  }

  async function copyDraft() {
    const draft = [`From: ${values.name} <${values.email}>`, values.subject && `Subject: ${values.subject}`, "", values.message].filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(draft);
      setToast("Message copied");
      window.setTimeout(() => setToast(""), 3000);
    } catch {
      setCopyError("Clipboard access is unavailable here. You can still select and copy the message in the form.");
    }
  }

  return (
    <>
      <SEO title="Contact — Alex Rann" description="Contact Alex Rann about a development or design project." path="/contact" />
      <section className="page-intro page-shell contact-intro">
        <span className="eyebrow">Contact</span>
        <h1>Let’s talk<br />about the work.</h1>
        <p>{contact.introduction || "Have a project in mind? Share a few details below."}</p>
      </section>
      <section className="contact-page page-shell">
        <aside className="contact-aside">
          <div><span className="eyebrow">Based in</span><p>{site.location}</p></div>
          {contact.email && <div><span className="eyebrow">Email</span><a href={`mailto:${contact.email}`}>{contact.email} <ArrowUpRight size={14} /></a></div>}
          {socialLinks.length > 0 && <div><span className="eyebrow">Elsewhere</span>{socialLinks.map((item) => <a href={item.url} key={item.label} target="_blank" rel="noreferrer">{item.label} <ArrowUpRight size={14} /></a>)}</div>}
        </aside>
        <form className="contact-form" onSubmit={submit} noValidate>
          <div className="form-grid">
            <Field label="Name" name="name" value={values.name} error={errors.name} onChange={(value) => update("name", value)} autoComplete="name" />
            <Field label="Email" name="email" type="email" value={values.email} error={errors.email} onChange={(value) => update("email", value)} autoComplete="email" />
          </div>
          <Field label="Subject" name="subject" value={values.subject} onChange={(value) => update("subject", value)} />
          <label className="form-field">
            <span>Message</span>
            <textarea name="message" rows={6} value={values.message} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined} onChange={(event) => update("message", event.target.value)} />
            {errors.message && <span className="field-error" id="message-error">{errors.message}</span>}
          </label>
          <div className="form-actions"><button className="button button-dark" type="submit">Review message <ArrowUpRight size={15} /></button><span>Required fields: name, email, message.</span></div>
        </form>
      </section>
      {showModal && <Modal title="This form isn’t connected yet." onClose={closeModal}>
        <p className="modal-copy">Your message has not been sent. Connect an email address or delivery provider in <code>src/data/contact.ts</code> before using this form to receive messages.</p>
        <div className="modal-actions"><button className="button button-dark" type="button" onClick={copyDraft}><Copy size={15} /> Copy message</button><button className="text-button" type="button" onClick={closeModal}>Back to form</button></div>
        {copyError && <p className="inline-error" role="status">{copyError}</p>}
      </Modal>}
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
}: {
  label: string;
  name: keyof FormFields;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <label className="form-field">
      <span>{label}{name !== "subject" && <i aria-hidden="true"> *</i>}</span>
      <input type={type} name={name} autoComplete={autoComplete} value={value} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => onChange(event.target.value)} />
      {error && <span className="field-error" id={errorId}>{error}</span>}
    </label>
  );
}
