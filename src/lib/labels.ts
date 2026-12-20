import type { Translate } from "@/lib/content";
import type { ContactLabels } from "@/components/site/contact-form";

export function contactLabels(t: Translate): ContactLabels {
  return {
    fullName: t("forms.fullName"), email: t("forms.workEmail"), phone: t("forms.phone"), organization: t("forms.companyOptional"),
    message: t("forms.message"), send: t("forms.send"), sending: t("forms.sending"), sent: t("contact.sent"), error: t("forms.error"),
  };
}
