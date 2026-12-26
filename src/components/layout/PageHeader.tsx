import React from "react";

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

/** Opening of the plain reading pages (privacy, terms): type and nothing else. */
export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="wrap above pt-36 pb-12 lg:pt-48 lg:pb-16">
      <h1 className="t-title text-midnight lg:text-[3.5rem]">
        <span className="line-mask">
          <span className="enter-line" style={delay(0)}>
            {title}
          </span>
        </span>
      </h1>
      <p className="enter-fade t-lead mt-4 max-w-[36rem] text-ink/80" style={delay(0)}>
        {description}
      </p>
    </header>
  );
}
