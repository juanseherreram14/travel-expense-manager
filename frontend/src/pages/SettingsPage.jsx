import Card from "../components/Card";

function SettingsPage() {
  return (
    <div className="space-y-5">
      <Card title="Settings" description="Basic application and session information.">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[8px] border border-border bg-app-bg px-4 py-3">
            <p className="text-[13px] font-medium text-text-primary">Frontend API target</p>
            <p className="mt-1 text-[13px] text-text-secondary">
              This application connects to the backend configured by <code>VITE_API_URL</code>.
            </p>
          </div>
          <div className="rounded-[8px] border border-border bg-app-bg px-4 py-3">
            <p className="text-[13px] font-medium text-text-primary">Invoice extraction</p>
            <p className="mt-1 text-[13px] text-text-secondary">
              Uploaded files are processed by the backend and may use AI-assisted extraction when configured.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default SettingsPage;
