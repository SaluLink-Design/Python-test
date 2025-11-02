'use client'

interface SidebarProps {
  onNewCase: () => void
}

export default function Sidebar({ onNewCase }: SidebarProps) {
  return (
    <div className="w-[282px] h-screen bg-gradient-to-b from-[#F2F2F2] to-transparent border-r border-[#1C1C1C]/10 flex flex-col justify-between">
      <div className="flex flex-col gap-5 p-5">
        <div className="border-b border-[#1C1C1C]/10 pb-4">
          <button
            onClick={onNewCase}
            className="w-full bg-[#1C1C1C] text-white rounded-[12px] px-4 py-2 text-lg font-normal hover:bg-[#1C1C1C]/90 transition-colors"
          >
            New Case
          </button>
        </div>
        <div className="flex flex-col gap-1">
          <button className="w-full text-left px-3 py-3 rounded-lg hover:bg-[#F7F9FB] transition-colors flex items-center gap-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 3H21V21H3V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-sm">View Cases</span>
          </button>
          <button className="w-full text-left px-3 py-3 rounded-lg hover:bg-[#F7F9FB] transition-colors flex items-center gap-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-sm">Clear conversations</span>
          </button>
          <button className="w-full text-left px-3 py-3 rounded-lg hover:bg-[#F7F9FB] transition-colors flex items-center gap-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M12 8V12L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <span className="text-sm">Light mode</span>
          </button>
          <button className="w-full text-left px-3 py-3 rounded-lg hover:bg-[#F7F9FB] transition-colors flex items-center gap-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M6 21V19C6 16.7909 7.79086 15 10 15H14C16.2091 15 18 16.7909 18 19V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <span className="text-sm">My account</span>
          </button>
          <button className="w-full text-left px-3 py-3 rounded-lg hover:bg-[#F7F9FB] transition-colors flex items-center gap-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 4H20V20H4V4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-sm">Updates & FAQ</span>
          </button>
          <button className="w-full text-left px-3 py-3 rounded-lg hover:bg-[#F7F9FB] transition-colors flex items-center gap-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 21H5C4.44772 21 4 20.5523 4 20V4C4 3.44772 4.44772 3 5 3H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M16 17L21 12L16 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M21 12H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <span className="text-sm">Log out</span>
          </button>
        </div>
      </div>
    </div>
  )
}

