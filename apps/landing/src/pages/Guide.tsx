/**
 * Layout of the pages that explain something: a title, a short answer, then sections.
 */

import { useId, type ReactNode } from 'react';

interface GuideProps {
  title: string;
  /** The short answer, read first */
  lead: ReactNode;
  children: ReactNode;
}

export function Guide({ title, lead, children }: GuideProps) {
  return (
    <article className="page py-10 md:py-16">
      <h1 tabIndex={-1} className="title-1 focus:outline-none">
        {title}
      </h1>
      <p className="mt-4 max-w-[44rem] text-lg leading-relaxed theme-heading sm:text-xl sm:leading-relaxed">{lead}</p>
      {children}
    </article>
  );
}

export function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="mt-12 md:mt-16">
      <h2 id={id} className="title-2">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Text({ children }: { children: ReactNode }) {
  return <p className="mt-4 max-w-[44rem] leading-relaxed sm:text-lg sm:leading-relaxed">{children}</p>;
}

interface FactTableProps {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly ReactNode[])[];
}

/** The first column names the row; numbers line up on the right. */
export function FactTable({ caption, columns, rows }: FactTableProps) {
  const cell = (i: number) => `py-2.5 ${i === 0 ? 'pr-4 text-left' : 'pl-4 text-right'}`;
  return (
    <div className="mt-6 max-w-[44rem] overflow-x-auto">
      <table className="w-full tabular-nums">
        <caption className="pb-2 text-left text-sm theme-muted">{caption}</caption>
        <thead>
          <tr className="align-bottom text-sm theme-muted">
            {columns.map((column, i) => (
              <th key={column} scope="col" className={`font-medium ${cell(i)}`}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-t border-theme-border">
              {row.map((value, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className={`font-semibold ${cell(i)}`}>
                    {value}
                  </th>
                ) : (
                  <td key={i} className={cell(i)}>
                    {value}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
