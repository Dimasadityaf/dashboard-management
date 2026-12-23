import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { textLinkClass } from "@/shared/components/uiStyles";

interface SectionHeaderProps {
  id: string;
  title: string;
  linkLabel: string;
  to: string;
}

export function SectionHeader({ id, title, linkLabel, to }: SectionHeaderProps) {
  return (
    <div className="flex h-7 items-center justify-between gap-3">
      <h2 id={id} className="text-lg font-semibold leading-[25px]">
        {title}
      </h2>
      <Link to={to} className={textLinkClass}>
        {linkLabel}
        <ChevronRight size={24} aria-hidden="true" />
      </Link>
    </div>
  );
}
