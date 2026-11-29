import Input from "@/components/ui/Input";

export default function CompanyForm() {
  return (
    <div className="ui-card p-4 sm:p-6">
      <fieldset disabled className="grid min-w-0 gap-4 sm:grid-cols-2">
        <legend className="mb-3 font-semibold text-brand">Company information</legend>
        <Input id="preview-company-name" label="Company name" />
        <Input id="preview-company-industry" label="Industry" />
        <Input id="preview-company-location" label="Location" />
        <Input id="preview-company-website" label="Website" type="url" />
        <div className="grid gap-2 sm:col-span-2">
          <label htmlFor="preview-company-description" className="text-sm font-semibold">Company description</label>
          <textarea id="preview-company-description" className="ui-control" rows={4} />
        </div>
      </fieldset>
    </div>
  );
}
