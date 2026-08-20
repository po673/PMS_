import { ArrowRight } from "lucide-react";
import "./PageHeader.css";

export default function PageHeader({ title, subtitle, actions, icon: Icon }) {
  return (
    <div className="page-header">
      <div className="page-header__copy">
        {Icon ? (
          <span className="page-header__icon" aria-hidden="true">
            <Icon size={18} strokeWidth={2.2} />
          </span>
        ) : null}
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </div>
  );
}
