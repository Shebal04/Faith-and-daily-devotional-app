import React from 'react';
import { 
  Home, 
  MessageSquare, 
  BookOpen, 
  Users, 
  User, 
  Sun, 
  Moon, 
  Bell, 
  Flame 
} from 'lucide-react';

export default function AppShell({ 
  activeTab, 
  setActiveTab, 
  streakCount = 7, 
  isDarkMode, 
  toggleDarkMode, 
  children 
}) {
  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'chat', label: 'AI Chat', icon: MessageSquare },
    { id: 'journal', label: 'Journal', icon: BookOpen },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className={`app-viewport-wrapper ${isDarkMode ? 'dark-theme' : ''}`}>
      <div className="app-container">
        
        {/* Sleek App Header */}
        <header className="app-header">
          <div className="header-title-area">
            <span className="header-subtitle">Daily Devotion</span>
            <h1 className="header-title">FaithGuide</h1>
          </div>
          
          <div className="header-actions">
            {/* Streak Counter Badge */}
            <div className="streak-badge" title={`${streakCount} Days Active Streak`}>
              <Flame size={16} className="streak-icon-active" />
              <span>{streakCount}d</span>
            </div>

            {/* Dark Mode Toggle */}
            <button 
              className="header-btn" 
              onClick={toggleDarkMode}
              aria-label="Toggle Theme"
              title={isDarkMode ? "Light Mode" : "Dark Mode"}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications Button */}
            <button className="header-btn" aria-label="Notifications" title="Notifications">
              <Bell size={18} />
            </button>
          </div>
        </header>

        {/* Scrollable Screen Content */}
        <main className="app-content-scroller">
          {children}
        </main>

        {/* Premium Bottom Navigation bar */}
        <nav className="app-navbar">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                aria-label={tab.label}
              >
                <div className="nav-item-icon-wrapper">
                  <IconComponent size={20} />
                </div>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

      </div>
    </div>
  );
}
