import Link from "next/link";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps, ReactNode } from "react";
import { CodeBlock } from "./CodeBlock";
import styles from "./Prose.module.css";

function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  return <a href={href} {...props} />;
}

function Table(props: ComponentProps<"table">) {
  return (
    <div className={styles.table}>
      <table {...props} />
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <aside className={`${styles.callout} ${styles.note}`}>
      <strong>Note</strong>
      {children}
    </aside>
  );
}

export function Warning({ children }: { children: ReactNode }) {
  return (
    <aside className={`${styles.callout} ${styles.warning}`}>
      <strong>Warning</strong>
      {children}
    </aside>
  );
}

export const components: MDXComponents = { a: Anchor, pre: CodeBlock, table: Table, Note, Warning };
