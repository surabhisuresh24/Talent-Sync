// src/pages/AdminDashboard.tsx
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  LogOut,
  Settings,
  Image,
  Users,
  FileText,
  Mail,
  Video,
  Newspaper,
  Info,
} from 'lucide-react';

import HeroEditor from '../components/admin/HeroEditor';
import WhatMakesDifferentEditor from '../components/admin/WhatMakesDifferentEditor';
import GlimpseEditor from '../components/admin/GlimpseEditor';
import CoreValuesEditor from '../components/admin/CoreValuesEditor';
import LeadersEditor from '../components/admin/LeadersEditor';
import PerksEditor from '../components/admin/PerksEditor';
import ContactEditor from '../components/admin/ContactEditor';
import LifeAtLakshyaEditor from '../components/admin/LifeAtLakshyaEditor';
import WhatsNewEditor from '../components/admin/WhatsNewEditor';
import FooterEditor from '../components/admin/FooterEditor';
import SiteSettingsEditor from '../components/admin/SiteSettingsEditor';
import GalleryMediaManager from '../components/admin/GalleryMediaManager';
import LakshyansAtWorkManager from '../components/admin/LakshyansAtWorkManager'; // ⭐ NEW

type Section =
  | 'settings'
  | 'hero'
  | 'different'
  | 'glimpse'
  | 'values'
  | 'leaders'
  | 'perks'
  | 'contact'
  | 'life'
  | 'lakshyansWork' // ⭐ NEW
  | 'gallery'
  | 'news'
  | 'footer';

export default function AdminDashboard() {
  const { signOut, user } = useAuth();
  const [activeSection, setActiveSection] = useState<Section>('settings');

  const menuItems: {
    id: Section;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'settings', label: 'Site Settings', icon: Settings },
    { id: 'hero', label: 'Hero Section', icon: Image },
    { id: 'different', label: 'What Makes Us Different', icon: FileText },
    { id: 'glimpse', label: 'Glimpse of Lakshya', icon: Image },
    { id: 'values', label: 'Core Values', icon: FileText },
    { id: 'leaders', label: 'Leaders', icon: Users },
    { id: 'perks', label: 'Perks & Benefits', icon: FileText },
    { id: 'contact', label: 'Contact Info', icon: Mail },
    { id: 'life', label: 'Life at Lakshya', icon: Video },
    {
      id: 'lakshyansWork',
      label: 'Lakshyans at Work',
      icon: Users, // you can swap to Video if you prefer
    },
    { id: 'gallery', label: 'Gallery', icon: Image },
    { id: 'news', label: "What's New", icon: Newspaper },
    { id: 'footer', label: 'Footer', icon: Info },
  ];

  const renderEditor = () => {
    switch (activeSection) {
      case 'settings':
        return <SiteSettingsEditor />;
      case 'hero':
        return <HeroEditor />;
      case 'different':
        return <WhatMakesDifferentEditor />;
      case 'glimpse':
        return <GlimpseEditor />;
      case 'values':
        return <CoreValuesEditor />;
      case 'leaders':
        return <LeadersEditor />;
      case 'perks':
        return <PerksEditor />;
      case 'contact':
        return <ContactEditor />;
      case 'life':
        return <LifeAtLakshyaEditor />;
      case 'lakshyansWork':
        return <LakshyansAtWorkManager />; // ⭐ NEW
      case 'gallery':
        return <GalleryMediaManager />;
      case 'news':
        return <WhatsNewEditor />;
      case 'footer':
        return <FooterEditor />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white shadow-lg relative">
        <div className="p-6 border-b">
          <h1 className="text-2xl font-bold text-teal-600">CMS Admin</h1>
          <p className="text-sm text-gray-600 mt-1">{user?.email}</p>
        </div>

        <nav className="p-4 space-y-1 pb-24">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeSection === item.id
                    ? 'bg-teal-50 text-teal-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-64 p-4 border-t bg-white">
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">{renderEditor()}</main>
    </div>
  );
}
