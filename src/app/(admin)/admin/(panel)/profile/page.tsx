/* eslint-disable @next/next/no-img-element -- uploaded images can live on any storage host */
import { db } from "@/lib/db";
import { ActionForm, Bilingual, Field } from "@/components/admin/form";
import { saveSettings } from "../../_actions/site";

export default async function ProfilePage() {
  const s = await db.siteSettings.findUniqueOrThrow({ where: { id: "site" } });
  return (
    <>
      <div className="admin-top"><div className="grid gap-1"><h1>Profile, photo & CV</h1><p>Your name, role and look across the whole site.</p></div></div>
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="panel">
          <h2>Identity</h2>
          <ActionForm action={saveSettings}>
            <Bilingual name="brandName" label="Name" defaults={{ ar: s.brandNameAr, en: s.brandNameEn }} required />
            <Bilingual name="role" label="Role (under the name in the header)" defaults={{ ar: s.roleAr, en: s.roleEn }} required />
            <Bilingual name="availability" label="Status badge on the portrait (leave empty to hide)" defaults={{ ar: s.availabilityAr, en: s.availabilityEn }} />
            <Field label="Logo letters" name="logoText" defaultValue={s.logoText} ltr required />
            <Field label="Contact email (shown on the contact page)" name="contactEmail" type="email" defaultValue={s.contactEmail} ltr />
          </ActionForm>
        </section>
        <section className="panel">
          <h2>Portrait</h2>
          <div className="inline items-start">
            <div style={{ width: 140, aspectRatio: "4/5", borderRadius: 18, overflow: "hidden", background: "linear-gradient(165deg,#2b2d30,#0a0a0a)", flex: "none" }}>
              {s.photoUrl ? <img src={s.photoUrl} alt="Current portrait" className="h-full w-full object-cover" /> : null}
            </div>
            <ActionForm action={saveSettings} submitLabel="Upload photo">
              <label className="field" htmlFor="photoFile">New photo (JPG, PNG or WebP; portrait 4:5 works best)<input id="photoFile" name="photoFile" type="file" accept="image/*" className="input" required /></label>
            </ActionForm>
          </div>
          <ActionForm action={saveSettings} submitLabel="Save link">
            <Field label="Or use an image link" name="photoUrl" defaultValue={s.photoUrl} ltr help="Clear the box and save to remove the photo." />
          </ActionForm>
        </section>
        <section className="panel">
          <h2>CV (PDF)</h2>
          <p className="mut text-sm">{s.activeCvUrl ? <>Active file: <a href={s.activeCvUrl} className="link" target="_blank" rel="noopener">{s.activeCvUrl.split("/").pop()}</a>. Downloaded {s.cvDownloadCount} times.</> : "No CV yet. The Download CV buttons send visitors to the About page until you add one."}</p>
          <ActionForm action={saveSettings} submitLabel="Upload CV">
            <label className="field" htmlFor="cvFile">New CV. It replaces the current one everywhere on the site.<input id="cvFile" name="cvFile" type="file" accept="application/pdf" className="input" required /></label>
          </ActionForm>
        </section>
        <section className="panel">
          <h2>Brand colour and theme</h2>
          <ActionForm action={saveSettings}>
            <label className="field" htmlFor="primaryColor">Primary colour<span className="inline"><input id="primaryColor" name="primaryColor" type="color" defaultValue={s.primaryColor} style={{ width: 56, height: 44, border: 0, background: "none" }} /><span className="counter">Used for buttons, links, highlights and the logo. Default #c8364a.</span></span></label>
            <label className="field" htmlFor="defaultTheme">Theme for first-time visitors
              <select id="defaultTheme" name="defaultTheme" className="input" defaultValue={s.defaultTheme}>
                <option value="system">Follow the visitor’s device</option><option value="light">Light</option><option value="dark">Dark</option>
              </select>
            </label>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
