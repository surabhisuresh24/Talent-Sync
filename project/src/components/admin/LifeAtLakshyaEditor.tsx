// src/components/admin/LifeAtLakshyaEditor.tsx

import LifeAtLakshyaIntroEditor from "./LifeAtLakshyaIntroEditor";
import LifeAtLakshyaMediaManager from "./LifeAtLakshyaMediaManager";

export default function LifeAtLakshyaEditor() {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Main section (title, description, buttons, URLs) */}
      <LifeAtLakshyaIntroEditor />

      {/* Media section (images/videos for main section, table view) */}
      <LifeAtLakshyaMediaManager />
    </div>
  );
}
