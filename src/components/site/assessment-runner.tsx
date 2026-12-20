"use client";
import { useActionState, useState } from "react";
import { submitAssessment, type FormState } from "@/app/(site)/actions";
import { sendEvent } from "@/components/site/tracker";

type Question = { id: string; text: string; category: string; options: { id: string; text: string }[] };
type Labels = Record<"title" | "description" | "consent" | "begin" | "fullName" | "email" | "phone" | "company" | "years" | "question" | "of" | "back" | "next" | "submit" | "answerAll" | "error" | "sending", string>;

export function AssessmentRunner({ assessmentId, slug, locale, questions, labels }: {
  assessmentId: string; slug: string; locale: string; questions: Question[]; labels: Labels;
}) {
  const [step, setStep] = useState<"info" | number>("info");
  const [person, setPerson] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [state, action, pending] = useActionState<FormState, FormData>(submitAssessment, null);

  if (step === "info") {
    return (
      <form
        className="card mx-auto grid max-w-[620px] gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setPerson(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>);
          sendEvent("ASSESSMENT_START", { label: slug });
          setStep(0);
        }}
      >
        <h1 className="text-[32px]">{labels.title}</h1>
        <p className="mut">{labels.description}</p>
        {([["fullName", labels.fullName, "text", true], ["email", labels.email, "email", true], ["phone", labels.phone, "tel", false], ["company", labels.company, "text", false]] as const).map(([name, label, type, req]) => (
          <label key={name} className="field" htmlFor={`as-${name}`}><span>{label}{req ? <> <i>*</i></> : null}</span>
            <input id={`as-${name}`} name={name} type={type} className="input" required={req} defaultValue={person[name]} dir={type === "text" ? undefined : "ltr"} />
          </label>
        ))}
        <label className="field" htmlFor="as-years"><span>{labels.years} <i>*</i></span>
          <input id="as-years" name="yearsExperience" type="number" min={0} max={60} className="input" required defaultValue={person.yearsExperience} />
        </label>
        <p className="mut text-sm">{labels.consent}</p>
        <button className="btn btn-primary">{labels.begin}</button>
      </form>
    );
  }

  const q = questions[step];
  const last = step === questions.length - 1;
  return (
    <div className="mx-auto grid max-w-[780px] gap-5">
      <div className="flex justify-between gap-3 text-sm"><span>{labels.question} {step + 1} {labels.of} {questions.length}</span><span className="link">{q.category}</span></div>
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={step}><i style={{ width: `${(step / questions.length) * 100}%` }} /></div>
      <h1 className="text-[clamp(24px,3.4vw,34px)]">{q.text}</h1>
      <div className="grid gap-3" role="radiogroup" aria-label={q.text}>
        {q.options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={answers[q.id] === o.id} className="btn option"
            onClick={() => {
              setAnswers((a) => ({ ...a, [q.id]: o.id }));
              if (!last) setTimeout(() => setStep(step + 1), 180);
            }}>
            {o.text}
          </button>
        ))}
      </div>
      <form action={action} className="flex flex-wrap items-center gap-3">
        <input type="hidden" name="assessmentId" value={assessmentId} />
        <input type="hidden" name="locale" value={locale} />
        {Object.entries(person).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <input type="hidden" name="answers" value={JSON.stringify(answers)} />
        <button type="button" className="btn btn-sm" onClick={() => setStep(step === 0 ? "info" : step - 1)}>{labels.back}</button>
        {last ? (
          <button className="btn btn-primary" disabled={pending || questions.some((x) => !answers[x.id])}>{pending ? labels.sending : labels.submit}</button>
        ) : answers[q.id] ? (
          <button type="button" className="btn btn-sm" onClick={() => setStep(step + 1)}>{labels.next}</button>
        ) : null}
        {last && questions.some((x) => !answers[x.id]) ? <span className="mut text-sm">{labels.answerAll}</span> : null}
        {state && !state.ok ? <p className="notice notice-err w-full" role="alert">{labels.error}</p> : null}
      </form>
    </div>
  );
}
