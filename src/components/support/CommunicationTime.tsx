const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Kigali",
});

export default function CommunicationTime({ value }: { value?: string }) {
  return value ? <time dateTime={value}>{dateFormat.format(new Date(value))} (CAT)</time> : null;
}
