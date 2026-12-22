"use client";

import { Fragment, useRef, useState } from "react";

/**
 * The command as pieces that do not break: a line may end at a space or after
 * a slash, never inside a word or at a hyphen ("bin-man" stays whole).
 */
const pieces = (command: string) =>
  command.split(" ").map((word, w) => (
    <Fragment key={w}>
      {w > 0 && " "}
      {word.split(/(?<=\/)/).map((part, p) => (
        <Fragment key={p}>
          {p > 0 && <wbr />}
          <span className="whitespace-nowrap">{part}</span>
        </Fragment>
      ))}
    </Fragment>
  ));

/**
 * An install command and the button that copies it. If the clipboard says no,
 * the command is selected instead, so Ctrl or Cmd and C still does it.
 */
export function CopyCommand({ command }: { command: string }) {
  const code = useRef<HTMLElement>(null);
  const [label, setLabel] = useState("Copy");

  const flash = (next: string) => {
    setLabel(next);
    window.setTimeout(() => setLabel("Copy"), 1600);
  };
  const select = () => {
    if (code.current) window.getSelection()?.selectAllChildren(code.current);
    flash("Selected");
  };
  const copy = () => {
    try {
      navigator.clipboard
        .writeText(command)
        .then(() => flash("Copied"), select);
    } catch {
      select();
    }
  };

  return (
    <div className="bg-well flex items-stretch">
      <code
        ref={code}
        className="font-code text-on-well min-w-0 flex-1 p-3 text-[11.5px]/[1.6] wrap-anywhere"
      >
        {pieces(command)}
      </code>
      <button
        type="button"
        data-needs-js
        onClick={copy}
        aria-label={label === "Copy" ? `Copy the command: ${command}` : label}
        className="border-on-well/25 text-on-well hover:bg-on-well hover:text-well focus-visible:outline-on-well min-h-11 min-w-18 flex-none cursor-pointer border-l px-3 text-[15px]/none focus-visible:-outline-offset-4"
      >
        {label}
      </button>
    </div>
  );
}
