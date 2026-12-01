import type { AppPage } from '../types';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const links: Array<{ id: AppPage; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'dashboard', label: 'Farmer Dashboard' },
    { id: 'detect', label: 'AI Disease Scan' },
    { id: 'warnings', label: 'Early Warnings & Weather' },
    { id: 'crops', label: 'Crop Management' },
    { id: 'history', label: 'Detection History' },
    { id: 'about', label: 'About Project' },
    { id: 'contact', label: 'Contact Us' },
    { id: 'login', label: 'Farmer Login' },
  ];

  return (
    <footer className="border-t border-[#DCE6D5] bg-[#F2F7EE] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
          <div className="max-w-sm">
            <span className="font-display text-lg font-bold text-[#14261A]">AgroGuard</span>
            <p className="mt-2 text-sm text-[#46604E] leading-relaxed">
              AI-Based Crop Disease Detection and Early Warning System. Detect Early, Protect Crops, Save Agriculture.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-2.5">
            {links.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className="text-left text-sm text-[#35523D] hover:text-[#15803D] hover:underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#DCE6D5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#46604E]">
          <span>AI-Based Crop Disease Detection and Early Warning System</span>
          <span>B.Tech Artificial Intelligence & Data Science Capstone Platform</span>
        </div>
      </div>
    </footer>
  );
}
