/** Links from an app to the page on sequentyol.com with every fact about a number. */
export function NumberPageLink({ n }: { n: number }) {
  return (
    <a href={`https://sequentyol.com/n/${n}`} className="block w-fit text-sm font-medium theme-link">
      All facts about {n.toLocaleString()}
    </a>
  );
}
