"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";

export default function CopyReferral({ label, value }: { label: string; value: string }) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback(label + " copied.");
    } catch {
      setFeedback("Copy failed. Select the text to copy it manually.");
    }
  }
  return <div className="ui-card grid min-w-0 gap-3 p-4">
    <h2 className="font-semibold text-brand">{label}</h2>
    <p className="select-all text-sm text-muted [overflow-wrap:anywhere]">{value}</p>
    <Button variant="secondary" className="justify-self-start" onClick={copy}>Copy {label.toLowerCase()}</Button>
    <p role="status" className="training-feedback min-h-5 text-sm text-brand">{feedback}</p>
  </div>;
}
