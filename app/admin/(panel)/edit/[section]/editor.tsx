"use client";

import { useState, useTransition } from "react";
import { sectionNames } from "../../../../content";
import type { Media } from "../../../../lib/data";
import { blankItem, isHex, type Field, type Section } from "../../../../lib/schema";
import { contrast } from "../../../../lib/theme";
import { resetSection, saveSection } from "../../../actions";
import { button, Errors, inputStyle } from "../../../ui";
import { PicturePicker } from "../../picture-picker";
import { SaveBar } from "../../save-bar";

type Value = Record<string, unknown>;

/** Draws a form for any section of the site from its description in schema.ts. */
export function Editor({ section, saved, media }: { section: Section; saved: Value; media: Media[] }) {
  const [value, setValue] = useState(saved);
  const [last, setLast] = useState(saved);
  const [errors, setErrors] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [busy, start] = useTransition();
  const changed = JSON.stringify(value) !== JSON.stringify(last);

  function run(action: () => ReturnType<typeof saveSection>, done: string) {
    start(async () => {
      const result = await action();
      setErrors(result.errors ?? []);
      setNote(result.errors ? "" : done);
      if (result.errors) window.scrollTo({ top: 0 });
      else {
        setValue(result.value);
        setLast(result.value);
      }
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveSection(section.key, value), "Saved. The site is up to date.");
      }}
      className="mt-6 grid max-w-[860px] gap-7 rounded-xl border border-line bg-surface p-5 shadow-xs sm:p-7"
    >
      <Errors errors={errors} />
      <Fields
        fields={section.fields}
        value={value}
        media={media}
        onChange={(next) => {
          setValue(next);
          setNote("");
        }}
      />
      {section.key === "appearance" && <ColourCheck value={value} />}
      <SaveBar busy={busy} changed={changed} note={note}>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (window.confirm(`Put “${section.label}” back to the original text and settings? What you saved here will be lost.`))
              run(() => resetSection(section.key), "Back to the original.");
          }}
          className={button.quiet}
        >
          Back to the original
        </button>
      </SaveBar>
    </form>
  );
}

type FieldsProps = { fields: Field[]; value: Value; media: Media[]; onChange: (value: Value) => void };

function Fields({ fields, value, media, onChange }: FieldsProps) {
  return fields.map((field) => (
    <FieldEditor key={field.key} field={field} value={value[field.key]} media={media} onChange={(next) => onChange({ ...value, [field.key]: next })} />
  ));
}

function FieldEditor({ field, value, media, onChange }: { field: Field; value: unknown; media: Media[]; onChange: (value: unknown) => void }) {
  const help = field.help && <span className="text-sm font-normal leading-relaxed text-muted">{field.help}</span>;
  const text = typeof value === "string" ? value : "";

  switch (field.type) {
    case "toggle":
      return (
        <label className="flex cursor-pointer items-center gap-4 font-medium">
          <input type="checkbox" role="switch" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
          <span
            aria-hidden
            className="flex h-6 w-11 shrink-0 rounded-full bg-fg/20 p-0.5 transition after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-red peer-checked:after:translate-x-5 peer-focus-visible:ring-3 peer-focus-visible:ring-red/30"
          />
          <span className="grid gap-0.5">
            {field.label}
            {help}
          </span>
        </label>
      );

    case "select":
      return (
        <label className="grid gap-2 text-[15px] font-medium">
          {field.label}
          <select value={text} onChange={(e) => onChange(e.target.value)} className={inputStyle}>
            {field.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {help}
        </label>
      );

    case "color":
      return (
        <div className="grid gap-2 font-medium" role="group" aria-label={field.label}>
          {field.label}
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="color"
              aria-label={`${field.label}: choose`}
              value={isHex(text) ? text : "#000000"}
              onChange={(e) => onChange(e.target.value)}
              className="size-12 cursor-pointer rounded-xl border border-line bg-surface p-1"
            />
            <input
              aria-label={`${field.label}: code`}
              value={text}
              onChange={(e) => onChange(e.target.value)}
              spellCheck={false}
              className={`${inputStyle} !w-32`}
            />
            {field.presets?.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-label={`Use ${preset}`}
                aria-pressed={preset === text.toLowerCase()}
                onClick={() => onChange(preset)}
                className="size-9 cursor-pointer rounded-full border border-line outline-offset-2 aria-pressed:outline-3 aria-pressed:outline-fg"
                style={{ background: preset }}
              />
            ))}
          </div>
          {help}
        </div>
      );

    case "image":
      return <PicturePicker label={field.label} help={field.help} value={text} media={media} canClear={!field.required} onChange={onChange} />;

    case "strings":
      return (
        <Rows
          label={field.label}
          help={field.help}
          items={Array.isArray(value) ? (value as string[]) : []}
          item={field.item}
          min={field.min}
          max={field.max}
          blank={() => ""}
          onChange={onChange}
          render={(item, change, i) => (
            <input aria-label={`${field.item} ${i + 1}`} value={item} maxLength={200} onChange={(e) => change(e.target.value)} className={inputStyle} />
          )}
        />
      );

    case "list":
      return <Cards field={field} items={Array.isArray(value) ? (value as Value[]) : []} media={media} onChange={onChange} />;

    case "sections": {
      const items = value as { id: string; visible: boolean }[];
      return (
        <Rows
          label={field.label}
          items={items}
          item="section"
          min={items.length}
          max={items.length}
          onChange={onChange}
          render={({ id, visible }, change) => (
            <label className="flex flex-1 cursor-pointer items-center gap-4 rounded-lg border border-line bg-ink/40 px-4 py-3">
              <input type="checkbox" checked={visible} onChange={(e) => change({ id, visible: e.target.checked })} className="size-5 accent-red" />
              <span className={visible ? "font-medium" : "text-muted line-through"}>{sectionNames[id]}</span>
            </label>
          )}
        />
      );
    }

    case "area":
      return (
        <label className="grid gap-2 text-[15px] font-medium">
          {field.label}
          <textarea
            value={text}
            rows={4}
            required={field.required}
            maxLength={field.max}
            onChange={(e) => onChange(e.target.value)}
            className={`${inputStyle} field-sizing-content min-h-28 leading-relaxed`}
          />
          {help}
        </label>
      );

    default:
      return (
        <label className="grid gap-2 text-[15px] font-medium">
          {field.label}
          <input
            type={field.type === "email" ? "email" : "text"}
            value={text}
            required={field.required}
            maxLength={field.max}
            onChange={(e) => onChange(e.target.value)}
            className={inputStyle}
          />
          {help}
        </label>
      );
  }
}

const moved = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

type RowsProps<T> = {
  label: string;
  help?: string;
  items: T[];
  item: string;
  min?: number;
  max?: number;
  blank?: () => T;
  onChange: (items: T[]) => void;
  render: (item: T, change: (item: T) => void, i: number) => React.ReactNode;
};

/** A simple list: one line for each item. */
function Rows<T>({ label, help, items, item, min = 0, max = 100, blank, onChange, render }: RowsProps<T>) {
  return (
    <fieldset>
      <legend className="font-medium">{label}</legend>
      {help && <p className="mt-1 text-sm leading-relaxed text-muted">{help}</p>}
      <ul className="mt-3 grid gap-2">
        {items.map((entry, i) => (
          <li key={i} className="flex items-center gap-2">
            {render(entry, (next) => onChange(items.map((old, j) => (j === i ? next : old))), i)}
            <Order i={i} count={items.length} name={`${item} ${i + 1}`} onMove={(to) => onChange(moved(items, i, to))} />
            {blank && (
              <button
                type="button"
                disabled={items.length <= min}
                aria-label={`Remove ${item} ${i + 1}`}
                onClick={() => onChange(items.filter((_, j) => j !== i))}
                className={button.small}
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      {blank && items.length < max && (
        <button type="button" onClick={() => onChange([...items, blank()])} className={`${button.small} mt-3`}>
          Add a {item}
        </button>
      )}
    </fieldset>
  );
}

function Order({ i, count, name, onMove }: { i: number; count: number; name: string; onMove: (to: number) => void }) {
  return (
    <span className="flex shrink-0 gap-1">
      <button type="button" disabled={i === 0} aria-label={`Move ${name} up`} onClick={() => onMove(i - 1)} className={button.small}>
        ↑
      </button>
      <button type="button" disabled={i === count - 1} aria-label={`Move ${name} down`} onClick={() => onMove(i + 1)} className={button.small}>
        ↓
      </button>
    </span>
  );
}

type CardsProps = { field: Extract<Field, { type: "list" }>; items: Value[]; media: Media[]; onChange: (items: Value[]) => void };

/** A list of larger things, such as projects. One is open at a time. */
function Cards({ field, items, media, onChange }: CardsProps) {
  const [open, setOpen] = useState(-1);
  const { item, title, min = 0, max = 100 } = field;

  return (
    <fieldset>
      <legend className="font-medium">{field.label}</legend>
      {field.help && <p className="mt-1 text-sm leading-relaxed text-muted">{field.help}</p>}
      <ul className="mt-3 grid gap-2.5">
        {items.map((entry, i) => {
          const picture = ["image", "desktop", "logo"].map((key) => entry[key]).find((src) => typeof src === "string" && src);
          const name = (entry[title] as string) || (picture ? "Picture" : `New ${item}`);
          return (
            <li key={i} className="rounded-lg border border-line bg-ink/40">
              <div className="flex items-center gap-2 p-2 pl-4">
                <button
                  type="button"
                  aria-expanded={open === i}
                  onClick={() => setOpen(open === i ? -1 : i)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2 text-left font-medium"
                >
                  {typeof entry.color === "string" && <span aria-hidden className="size-5 shrink-0 rounded-full border border-line" style={{ background: entry.color }} />}
                  <span className="truncate">{name}</span>
                </button>
                <span className="max-sm:hidden">
                  <Order
                    i={i}
                    count={items.length}
                    name={name}
                    onMove={(to) => {
                      onChange(moved(items, i, to));
                      setOpen(-1);
                    }}
                  />
                </span>
                <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-label={`${open === i ? "Close" : "Edit"} ${name}`} className={button.small}>
                  {open === i ? "Close" : "Edit"}
                </button>
              </div>
              {open === i && (
                <div className="grid gap-6 border-t border-line px-4 pb-5 pt-5">
                  <Fields fields={field.fields} value={entry} media={media} onChange={(next) => onChange(items.map((old, j) => (j === i ? next : old)))} />
                  <div className="flex flex-wrap gap-2">
                    <span className="sm:hidden">
                      <Order
                        i={i}
                        count={items.length}
                        name={name}
                        onMove={(to) => {
                          onChange(moved(items, i, to));
                          setOpen(to);
                        }}
                      />
                    </span>
                    {items.length > min && (
                      <button
                        type="button"
                        onClick={() => {
                          onChange(items.filter((_, j) => j !== i));
                          setOpen(-1);
                        }}
                        className={button.small}
                      >
                        Remove this {item}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {items.length < max && (
        <button
          type="button"
          onClick={() => {
            onChange([...items, blankItem(field.fields)]);
            setOpen(items.length);
          }}
          className={`${button.quiet} mt-3`}
        >
          Add a {item}
        </button>
      )}
    </fieldset>
  );
}

/** Shows how the colours look together, and warns when text would be hard to read. */
function ColourCheck({ value }: { value: Value }) {
  const { accent, light, dark } = value as Record<string, string>;
  if (![accent, light, dark].every(isHex)) return null;
  const onAccent = contrast(accent, "#000000") >= contrast(accent, "#ffffff") ? "#000000" : "#ffffff";
  const problems = [
    contrast(accent, light) < 3 && "The main colour is hard to see on the light background. Try a darker one.",
    contrast(accent, dark) < 3 && "The main colour is hard to see on the dark background. Try a lighter one.",
    contrast(light, "#0c0c0d") < 7 && "The light background is too dark for the text on it.",
    contrast(dark, "#ffffff") < 7 && "The dark background is too light for the text on it.",
  ].filter((problem): problem is string => Boolean(problem));

  return (
    <div>
      <p className="font-medium">Preview</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {[
          { name: "Light mode", background: light, text: "#0c0c0d" },
          { name: "Dark mode", background: dark, text: "#ffffff" },
        ].map(({ name, background, text }) => (
          <div key={name} className="rounded-2xl border border-line p-6" style={{ background, color: text }}>
            <p className="font-display text-5xl font-black uppercase leading-none">
              Selected <span style={{ color: accent }}>work</span>
            </p>
            <span className="mt-5 inline-block rounded-full px-5 py-2.5 font-semibold" style={{ background: accent, color: onAccent }}>
              {name}
            </span>
          </div>
        ))}
      </div>
      <ul role="status" className="mt-3 grid gap-1">
        {problems.map((problem) => (
          <li key={problem}>{problem}</li>
        ))}
      </ul>
    </div>
  );
}
