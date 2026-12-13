import PageContainer from "@/components/layout/PageContainer";
import InquiryForm from "@/components/inquiry/InquiryForm";
import {
  CONTACT_EMAIL,
  CONTACT_EMAIL_ALTERNATIVE,
  CONTACT_INTRO,
  CONTACT_TELEGRAM_URL,
  CONTACT_WHATSAPP_URL,
} from "@/lib/brand";

export const metadata = {
  title: "Contact",
  description: "Get in touch about a painting, a commission or a project.",
};

const linkClass = "inline-flex min-h-11 items-center underline underline-offset-4";

export default function ContactPage() {
  return (
    <PageContainer className="py-10 md:py-16">
      <div className="max-w-[68ch]">
        <h1 className="mb-6 text-heading font-medium text-ink">Contact</h1>
        {CONTACT_INTRO && <p className="reading mb-10 text-lead text-ink font-light">{CONTACT_INTRO}</p>}

        <h2
          id="designers"
          className="mb-3 scroll-mt-6 text-lead font-medium text-ink"
        >
          Commissions, murals and other projects
        </h2>
        <div className="mb-8">
          <InquiryForm variant={{ kind: "general" }} />
        </div>
        <p className="text-ink">
          {CONTACT_EMAIL_ALTERNATIVE}{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
            {CONTACT_EMAIL}
          </a>
          .
        </p>
        <ul className="text-ink">
          {CONTACT_TELEGRAM_URL && (
            <li>
              Telegram:{" "}
              <a href={CONTACT_TELEGRAM_URL} className={linkClass} rel="noopener noreferrer">
                Open a chat
              </a>
            </li>
          )}
          {CONTACT_WHATSAPP_URL && (
            <li>
              WhatsApp:{" "}
              <a href={CONTACT_WHATSAPP_URL} className={linkClass} rel="noopener noreferrer">
                Open a chat
              </a>
            </li>
          )}
        </ul>
      </div>
    </PageContainer>
  );
}
