import { requireAdmin } from "../../../lib/auth";
import { readContent, readMessages } from "../../../lib/data";
import { isEmail } from "../../../lib/schema";
import { Inbox, Mail, MailWarning } from "lucide-react";
import { Badge, button, Empty, PageHeading } from "../../ui";
import { formatTime } from "../format";
import { MessageButtons } from "./message-buttons";

export default async function MessagesPage() {
  await requireAdmin();
  const [messages, { contact }] = await Promise.all([readMessages(), readContent()]);
  const unread = messages.filter(({ is_read }) => !is_read).length;
  return (
    <div className="grid gap-6">
      <PageHeading title="Messages" about="Everything sent through your contact form. You also get each one by email.">
        {unread > 0 && <Badge tone="accent">{unread} unread</Badge>}
      </PageHeading>
      {messages.length ? (
        <ul className="grid gap-3">
          {messages.map(({ id, answers, is_read, emailed, created_at }) => {
            const address = answers.find(({ value }) => isEmail(value))?.value;
            return (
              <li key={id} className={`relative overflow-clip rounded-xl border border-line bg-surface px-5 py-4.5 shadow-xs ${is_read ? "" : "before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-red"}`}>
                <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-muted">
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden className="grid size-8 place-items-center rounded-full bg-fg/7 text-xs font-semibold text-fg">
                      {(answers[0]?.value || "?").slice(0, 1).toUpperCase()}
                    </span>
                    <span className="font-medium text-fg">{answers[0]?.value || "No name"}</span>
                    {address && <span className="max-sm:hidden">{address}</span>}
                  </span>
                  <span className="flex items-center gap-2.5">
                    {!is_read && <Badge tone="accent">Unread</Badge>}
                    {formatTime(created_at, contact.timeZone)}
                  </span>
                </p>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  {answers.map(({ label, value }) => (
                    <div key={label} className={value.length > 60 ? "sm:col-span-2" : ""}>
                      <dt className="text-sm text-muted">{label}</dt>
                      <dd className="whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">{value}</dd>
                    </div>
                  ))}
                </dl>
                {!emailed && (
                  <p className="mt-4 flex items-center gap-2 text-sm text-soft">
                    <MailWarning aria-hidden className="size-4 text-warn" />
                    This one could not be emailed to you, so it is only here.
                  </p>
                )}
                <div className="mt-5 flex flex-wrap gap-2">
                  {address && (
                    <a href={`mailto:${address}`} className={button.small}>
                      <Mail aria-hidden />
                      Reply by email
                    </a>
                  )}
                  <MessageButtons id={id} isRead={is_read} />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty icon={<Inbox />} title="No messages yet">
          Messages from your contact form appear here.
        </Empty>
      )}
    </div>
  );
}
