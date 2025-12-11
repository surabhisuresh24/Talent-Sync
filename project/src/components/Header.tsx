import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm z-50 shadow-sm">
      <nav className="container mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img src="/BLUE.png" alt="Lakshya Logo" className="h-14 w-auto" />
          </div>

          <div className="hidden lg:flex items-center space-x-1">
            <a href="#opening-statements" className="text-white px-4 py-2 rounded text-sm font-medium" style={{ backgroundColor: '#7fb3d5' }}>Opening Statement</a>
            <a href="#why-join" className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2 text-sm font-medium">Why Join Us</a>
            <a href="#glimpse" className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2 text-sm font-medium">Glimpse of Lakshya</a>
            <a href="#core-values" className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2 text-sm font-medium">Core Values</a>
            <a href="#leaders" className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2 text-sm font-medium">Meet our Leader</a>
            <a href="#perks" className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2 text-sm font-medium">Perks & Benefits</a>
            <a href="#life" className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2 text-sm font-medium">Life at Lakshya</a>
            {/* <a href="#work" className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2 text-sm font-medium">Lakshyans at Work</a> */}
            <a href="#join" className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2 text-sm font-medium">Join Us</a>
            <a href="#about" className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2 text-sm font-medium">Know More About Us</a>
          </div>

          <button
            className="lg:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 space-y-2 animate-fadeIn">
            <a href="#opening-statements" className="block text-gray-700 hover:text-blue-600 transition-colors text-sm">Opening Statement</a>
            <a href="#why-join" className="block text-gray-700 hover:text-blue-600 transition-colors text-sm">Why Join Us</a>
            <a href="#glimpse" className="block text-gray-700 hover:text-blue-600 transition-colors text-sm">Glimpse of Lakshya</a>
            <a href="#core-values" className="block text-gray-700 hover:text-blue-600 transition-colors text-sm">Core Values</a>
            <a href="#leaders" className="block text-gray-700 hover:text-blue-600 transition-colors text-sm">Meet our Leader</a>
            <a href="#perks" className="block text-gray-700 hover:text-blue-600 transition-colors text-sm">Perks & Benefits</a>
            <a href="#life" className="block text-gray-700 hover:text-blue-600 transition-colors text-sm">Life at Lakshya</a>
            <a href="#work" className="block text-gray-700 hover:text-blue-600 transition-colors text-sm">Lakshyans at Work</a>
            <a href="#join" className="block text-gray-700 hover:text-blue-600 transition-colors text-sm">Join Us</a>
            <a href="#about" className="block text-gray-700 hover:text-blue-600 transition-colors text-sm">Know More About Us</a>
          </div>
        )}
      </nav>
    </header>
  );
}
