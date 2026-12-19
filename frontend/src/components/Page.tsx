import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeftIcon } from "./icons";

interface PageProps {
  title: string;
  kicker?: string;
  backTo?: string;
  backLabel?: string;
  size?: "normal" | "small";
  children?: ReactNode;
}

/** Layout shared by every page except the top page. */
function Page({ title, kicker, backTo = "/#posts", backLabel = "All posts", size = "normal", children }: PageProps) {
  return (
    <main className="page">
      <title>{`${title} | React × Rails`}</title>
      <div className={`wrap ${size === "small" ? "slim" : "narrow"}`}>
        <Link className="back" to={backTo}>
          <ArrowLeftIcon />
          {backLabel}
        </Link>
        {kicker && <div className="kicker">{kicker}</div>}
        <h1 className="page-title">{title}</h1>
        {children}
      </div>
    </main>
  );
}

export default Page;
