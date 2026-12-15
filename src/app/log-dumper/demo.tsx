"use client";

import { Actor } from "@/components/crew/actor";
import { CopyCommand } from "@/components/crew/copy-command";
import { pixelButton } from "@/components/crew/pixel-button";
import { MotionProvider } from "@/components/motion-provider";
import { HEADING, KICKER, LABEL, Wrap } from "@/components/sections/kit";
import { cn } from "@/lib/utils";
import {
  LogDevTools,
  LogDumper,
  useLogger,
  type LogEntry,
  type LogLevel,
} from "@stevenmckinnon/log-dumper";
import { motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const INSTALL = "pnpm add @stevenmckinnon/log-dumper";
const NPM = "https://www.npmjs.com/package/@stevenmckinnon/log-dumper";
const GITHUB = "https://github.com/stevenmckinnon/log-dumper";

/** The context every call on this page may carry, so the logging is type-checked. */
interface AppLogContext {
  count?: number;
  component?: string;
  action?: string;
  userId?: string;
}

/** Kept outside the component so the named logger is not looked up again every render. */
const AUTH_OPTIONS = { forwardToConsole: true };

const PANEL = "bg-card shadow-lift m-[3px] flex flex-col gap-4 p-6";
const PANEL_TITLE = "font-display text-2xl/tight font-bold tracking-[-0.01em]";

const Panel = ({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children: React.ReactNode;
}) => (
  <section aria-label={title} className={PANEL}>
    <div>
      <p className={cn(LABEL, "text-ink-2")}>{label}</p>
      <h2 className={cn(PANEL_TITLE, "mt-1.5")}>{title}</h2>
    </div>
    {children}
  </section>
);

const Buttons = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap gap-2">{children}</div>
);

const small = (tone: "hi" | "plain" = "plain") =>
  pixelButton(tone, "min-h-11 px-4 text-sm/[1.1]");

/** The default logger, at every level, with a count to put in the context. */
const Counter = () => {
  const [count, setCount] = useState(0);
  const { logDebug, logInfo, logWarn, logError } = useLogger<AppLogContext>();

  const add = () => {
    logDebug("Add pressed", { component: "Counter" });
    logInfo("Count went up", { count: count + 1, component: "Counter" });
    setCount((c) => c + 1);
  };
  const takeAway = () => {
    logInfo("Count went down", { count: count - 1, component: "Counter" });
    setCount((c) => c - 1);
  };
  const warn = () =>
    logWarn("A warning, on purpose", { count, action: "warn" });
  const fail = () => {
    try {
      throw new Error("An error, on purpose");
    } catch (error) {
      logError(error as Error, { count, action: "error" });
    }
  };

  return (
    <Panel label="Default logger" title="Every level, with context">
      <p className="text-ink-2">
        Debug, info, warn and error from the default logger. Each line carries
        the count, typed, so a wrong key would not compile.
      </p>
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={takeAway}
          aria-label="Take one away"
          className={pixelButton("plain", "min-w-12 text-xl")}
        >
          -
        </button>
        <motion.output
          key={count}
          initial={{ scale: 1.25 }}
          animate={{ scale: 1 }}
          // Two steps, not a glide: the page's buttons move the same way.
          transition={{
            duration: 0.15,
            ease: (t: number) => Math.ceil(t * 2) / 2,
          }}
          className="font-display min-w-[2ch] text-center text-5xl/none font-extrabold tabular-nums"
        >
          {count}
        </motion.output>
        <button
          type="button"
          onClick={add}
          aria-label="Add one"
          className={pixelButton("hi", "min-w-12 text-xl")}
        >
          +
        </button>
      </div>
      <Buttons>
        <button type="button" onClick={warn} className={small()}>
          Log a warning
        </button>
        <button type="button" onClick={fail} className={small()}>
          Log an error
        </button>
      </Buttons>
    </Panel>
  );
};

/** A named logger: its own stream, tagged with its name. */
const Auth = () => {
  const { logInfo, logWarn, logError } = useLogger<AppLogContext>(
    "auth",
    AUTH_OPTIONS,
  );

  return (
    <Panel label="Named logger" title="One stream per module">
      <p className="text-ink-2">
        <code className="font-code text-[0.9em]">
          useLogger(&quot;auth&quot;)
        </code>{" "}
        keeps its own log, tagged auth. These also go to the browser console.
      </p>
      <Buttons>
        <button
          type="button"
          onClick={() =>
            logInfo("User logged in", { userId: "user_123", action: "login" })
          }
          className={small()}
        >
          Log in
        </button>
        <button
          type="button"
          onClick={() =>
            logWarn("Session expiring soon", { userId: "user_123" })
          }
          className={small()}
        >
          Session warning
        </button>
        <button
          type="button"
          onClick={() =>
            logError(new Error("Auth token expired"), { userId: "user_123" })
          }
          className={small()}
        >
          Auth error
        </button>
      </Buttons>
    </Panel>
  );
};

/** Throws while rendering, so the provider's error boundary has something to catch. */
const Crash = () => {
  const [broken, setBroken] = useState(false);
  if (broken)
    throw new Error("A crash, on purpose, to test the error boundary");

  return (
    <Panel label="Error boundary" title="Crash the page">
      <p className="text-ink-2">
        The provider wraps the page in an error boundary. It logs the crash and
        shows a fallback with a way back.
      </p>
      <Buttons>
        <button
          type="button"
          onClick={() => setBroken(true)}
          className={small()}
        >
          Crash it
        </button>
      </Buttons>
    </Panel>
  );
};

const LEVEL: Record<LogLevel, string> = {
  debug: "bg-ink-2 text-paper",
  info: "bg-council text-on-well",
  warn: "bg-paper-2 text-ink",
  error: "bg-terra text-on-well",
};

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour12: false });

/**
 * What the loggers have caught, as it happens. Both streams, the default and
 * auth, in the order they were written. Read from the loggers themselves, so
 * the line limit and Clear are theirs.
 */
const Console = () => {
  const main = useLogger<AppLogContext>();
  const auth = useLogger<AppLogContext>("auth", AUTH_OPTIONS);
  const both = useCallback(
    (): LogEntry<AppLogContext>[] =>
      [...main.getLogs(), ...auth.getLogs()].sort((a, b) =>
        a.timestamp.localeCompare(b.timestamp),
      ),
    [main, auth],
  );
  // Read once on mount: empty on a fresh page, the crash and what came before
  // it when the error boundary puts the page back.
  const [entries, setEntries] = useState(both);
  const list = useRef<HTMLOListElement>(null);
  const read = useCallback(() => setEntries(both()), [both]);

  useEffect(() => {
    const stop = [main.subscribe(read), auth.subscribe(read)];
    return () => stop.forEach((each) => each());
  }, [main, auth, read]);

  useEffect(() => {
    const box = list.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [entries]);

  const clear = () => {
    main.clearLogs();
    auth.clearLogs();
    read();
  };

  return (
    <section aria-labelledby="console-heading" className="relative mt-[78px]">
      <Actor
        who="crab"
        mood={entries.length ? "clipboard" : "idle"}
        className="pointer-events-none absolute right-5 bottom-full w-[130px]"
      />
      <div className="bg-well text-on-well shadow-lift m-[3px]">
        <div className="border-on-well/25 flex items-center justify-between gap-3 border-b-2 px-4 py-3">
          <h2 id="console-heading" className={LABEL}>
            Console
          </h2>
          <p className={cn(LABEL, "text-on-well/70")}>
            {entries.length} {entries.length === 1 ? "line" : "lines"}
          </p>
        </div>
        <ol
          ref={list}
          role="log"
          aria-label="Log lines"
          tabIndex={0}
          className="font-code h-[260px] overflow-y-auto px-4 py-3 text-[11.5px]/[1.7] lg:h-[360px]"
        >
          {entries.length === 0 && (
            <li className="text-on-well/70">Nothing yet. Press a button.</li>
          )}
          {entries.map((entry) => (
            <li key={entry.id} className="wrap-anywhere">
              <span className="text-on-well/60">{time(entry.timestamp)}</span>{" "}
              <span
                className={cn(
                  "inline-block w-[6ch] text-center text-[10px]/[1.5] uppercase",
                  LEVEL[entry.level],
                )}
              >
                {entry.level}
              </span>{" "}
              {entry.loggerName && (
                <span className="text-on-well/70">[{entry.loggerName}] </span>
              )}
              {entry.message}
              {entry.context && (
                <span className="text-on-well/60">
                  {" "}
                  {JSON.stringify(entry.context)}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => main.downloadLog("log-dumper-demo.json")}
          className={small()}
        >
          Download the log
        </button>
        <button type="button" onClick={clear} className={small()}>
          Clear
        </button>
      </div>
      <p className="text-ink-2 mt-4 text-sm">
        The download is the default logger&apos;s JSON. The panel in the corner
        is the library&apos;s own DevTools, with filters and search; Cmd or
        Ctrl, Shift and D shows and hides it.
      </p>
    </section>
  );
};

const Intro = () => (
  <>
    <Link
      href="/#things"
      className={cn(
        LABEL,
        "hover:text-stamp inline-block py-2 underline underline-offset-[3px]",
      )}
    >
      Back to Things I made
    </Link>
    <h1 className={cn(HEADING, "mt-6")}>Log Dumper</h1>
    <p className={KICKER}>
      A TypeScript library for React. It records what people did and what broke,
      shows it in a live panel and hands it over as JSON. Everything on this
      page is running it.
    </p>
    <div className="mt-7 flex max-w-[640px] flex-col gap-4">
      <CopyCommand command={INSTALL} />
      <div className="flex flex-wrap gap-2">
        <a
          href={NPM}
          target="_blank"
          rel="noopener noreferrer"
          className={small()}
        >
          npm
        </a>
        <a
          href={GITHUB}
          target="_blank"
          rel="noopener noreferrer"
          className={small()}
        >
          GitHub
        </a>
      </div>
    </div>
  </>
);

const Demo = () => (
  <Wrap className="pt-16">
    <Intro />
    <div className="mt-16 grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className="flex flex-col gap-8">
        <Counter />
        <Auth />
        <Crash />
      </div>
      <div className="lg:sticky lg:top-6">
        <Console />
      </div>
    </div>
  </Wrap>
);

/** What the error boundary shows once something has crashed. */
const Fallback = ({ error, reset }: { error: Error; reset: () => void }) => (
  <Wrap className="pt-16">
    <div className="flex flex-wrap items-end gap-x-14 gap-y-9">
      <div className="max-w-[640px] min-w-0">
        <p className={cn(LABEL, "text-ink-2")}>Error boundary</p>
        <h1 className={cn(HEADING, "mt-4")}>Caught it.</h1>
        <p className="text-ink-2 mt-5 max-w-[46ch] text-lg">
          The boundary logged the crash and put this up instead of a blank page.
        </p>
        <pre className="bg-well text-on-well font-code shadow-px-2 mt-6 p-3 text-[11.5px]/[1.6] whitespace-pre-wrap">
          {error.message}
        </pre>
        <div className="mt-8">
          <button type="button" onClick={reset} className={pixelButton("hi")}>
            Put it back
          </button>
        </div>
      </div>
      <Actor who="crab" mood="clipboard" className="w-55 max-sm:w-40" />
    </div>
  </Wrap>
);

/**
 * The page, inside the library's provider. Framer Motion is used for the
 * count only, and this is the one page that uses it, so it brings its own
 * MotionProvider to respect reduced motion.
 */
export const LogDumperDemo = () => (
  <MotionProvider>
    <LogDumper
      maxLogs={200}
      forwardToConsole
      captureErrors
      errorFallback={(error, reset) => <Fallback error={error} reset={reset} />}
    >
      <Demo />
      <LogDevTools
        position="bottom-right"
        defaultVisible
        defaultCollapsed
        theme="light"
        maxHeight={400}
      />
    </LogDumper>
  </MotionProvider>
);
