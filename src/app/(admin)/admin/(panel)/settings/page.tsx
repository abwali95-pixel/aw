/* eslint-disable @next/next/no-html-link-for-pages -- these links download CSV files from route handlers, not pages */
import { db } from "@/lib/db";
import { ActionForm, Field } from "@/components/admin/form";
import { changePassword, saveSettings } from "../../_actions/site";

export default async function SettingsPage() {
  const s = await db.siteSettings.findUniqueOrThrow({ where: { id: "site" } });
  return (
    <>
      <div className="admin-top"><div className="grid gap-1"><h1>Settings</h1><p>Site address, analytics and your login.</p></div></div>
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="panel">
          <h2>Site</h2>
          <ActionForm action={saveSettings}>
            <Field label="Site address" name="siteUrl" defaultValue={s.siteUrl} ltr required help="Used for canonical links, the sitemap and share previews." />
          </ActionForm>
        </section>
        <section className="panel">
          <h2>Analytics</h2>
          <ActionForm action={saveSettings}>
            <input type="hidden" name="__booleans" value="firstPartyAnalytics" />
            <label className="field ck inline" htmlFor="firstPartyAnalytics"><input id="firstPartyAnalytics" name="firstPartyAnalytics" type="checkbox" defaultChecked={s.firstPartyAnalytics} style={{ width: 20, height: 20 }} /> Built-in analytics (cookie-free, no personal data stored)</label>
            <Field label="Google Analytics 4 Measurement ID (optional)" name="ga4MeasurementId" defaultValue={s.ga4MeasurementId} ltr placeholder="G-XXXXXXXXXX" help="When filled in, GA4 loads on public pages only. GA4 uses cookies, so you may need a consent banner for EU visitors." />
          </ActionForm>
        </section>
        <section className="panel">
          <h2>Change password</h2>
          <ActionForm action={changePassword} submitLabel="Change password" resetOnSuccess>
            <Field label="Current password" name="current" type="password" required />
            <Field label="New password (12+ characters)" name="next" type="password" required />
            <Field label="Repeat new password" name="confirm" type="password" required />
          </ActionForm>
        </section>
        <section className="panel">
          <h2>Exports</h2>
          <p className="mut text-sm">Download your data as CSV files that open in Excel or Google Sheets.</p>
          <div className="inline">
            <a className="btn btn-sm" href="/api/admin/export/submissions">Assessment submissions</a>
            <a className="btn btn-sm" href="/api/admin/export/inquiries">Inbox messages</a>
            <a className="btn btn-sm" href="/api/admin/export/invoices">Invoice requests</a>
            <a className="btn btn-sm" href="/api/admin/export/analytics?range=90d">Analytics events (90 days)</a>
          </div>
        </section>
      </div>
    </>
  );
}
