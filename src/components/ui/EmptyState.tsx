import type { ReactNode } from "react";
import Card from "./Card";
import Icon from "./Icon";

export default function EmptyState({
  title, description, action,
}: { title: string; description: string; action?: ReactNode }) {
  return (
    <Card className="marketplace-empty">
      <span className="marketplace-empty-icon"><Icon name="list" /></span>
      <div className="grid min-w-0 justify-items-start gap-2 [overflow-wrap:anywhere]">
        <p className="font-semibold text-brand">{title}</p>
        <p className="text-sm leading-6 text-muted">{description}</p>
        {action && <div className="mt-1">{action}</div>}
      </div>
    </Card>
  );
}
