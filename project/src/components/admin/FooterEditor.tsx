import { useState } from 'react';

export default function FooterEditor() {
  const [footer] = useState({
    company_name: 'Lakshya',
    description: 'Building the future of work',
    copyright_text: '© 2024 Lakshya. All rights reserved.'
  });

  return (
    <div className="max-w-4xl">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Footer Settings</h2>
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-600">Footer settings can be managed in the site configuration files.</p>
        <div className="mt-4 space-y-2">
          <p><strong>Company Name:</strong> {footer.company_name}</p>
          <p><strong>Description:</strong> {footer.description}</p>
          <p><strong>Copyright:</strong> {footer.copyright_text}</p>
        </div>
      </div>
    </div>
  );
}
