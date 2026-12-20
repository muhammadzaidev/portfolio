"use client";

import { useTransition } from "react";
import { deleteMessage, markMessage } from "../../actions";
import { button } from "../../ui";

export function MessageButtons({ id, isRead }: { id: string; isRead: boolean }) {
  const [busy, start] = useTransition();
  return (
    <>
      <button type="button" disabled={busy} onClick={() => start(() => markMessage(id, !isRead))} className={button.small}>
        {isRead ? "Mark as unread" : "Mark as read"}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          if (window.confirm("Delete this message for good?")) start(() => deleteMessage(id));
        }}
        className={button.small}
      >
        Delete
      </button>
    </>
  );
}
