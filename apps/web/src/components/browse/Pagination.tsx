import Link from "next/link";
import { pageHref } from "@/lib/browse/pagination";
import styles from "./browse.module.css";

type Props = {
  /** The address without a page, such as "/sets" or "/sets/pokemon/sv1". */
  basePath: string;
  page: number;
  pages: number;
};

/** Previous and next links with the page number. Nothing is shown for a single page. */
export function Pagination({ basePath, page, pages }: Props) {
  if (pages <= 1) return null;
  return (
    <nav className={styles.pagination} aria-label="Pagination">
      {page > 1 ? (
        <Link href={pageHref(basePath, page - 1)} rel="prev">
          Previous
        </Link>
      ) : null}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link href={pageHref(basePath, page + 1)} rel="next">
          Next
        </Link>
      ) : null}
    </nav>
  );
}
