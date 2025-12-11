import { useState } from 'react';

export default function SiteSettingsEditor() {
  const [settings] = useState({
    site_name: 'Lakshya Career Portal',
    primary_color: '#48BBB3',
    secondary_color: '#5B9FD6',
  });

  return (
    <div className="max-w-4xl">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Site Settings</h2>
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-600">Site settings can be managed in environment variables and configuration files.</p>
        <div className="mt-4 space-y-2">
          <p><strong>Site Name:</strong> {settings.site_name}</p>
          <p><strong>Primary Color:</strong> <span className="inline-block w-6 h-6 rounded" style={{ backgroundColor: settings.primary_color }}></span> {settings.primary_color}</p>
          <p><strong>Secondary Color:</strong> <span className="inline-block w-6 h-6 rounded" style={{ backgroundColor: settings.secondary_color }}></span> {settings.secondary_color}</p>
        </div>
      </div>
    </div>
  );
}
