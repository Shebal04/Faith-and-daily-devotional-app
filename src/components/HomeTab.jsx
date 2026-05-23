import React, { useState } from 'react';
import { Bookmark, Share2, Copy, Check, ChevronRight, PenTool } from 'lucide-react';

export default function HomeTab({ 
  dailyVerse, 
  isBookmarked, 
  onToggleBookmark, 
  onSaveReflection, 
  savedReflectionText,
  setActiveTab 
}) {
  const [reflectionInput, setReflectionInput] = useState(savedReflectionText || '');
  const [isCopied, setIsCopied] = useState(false);
  const [isShared, setIsShared] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Mock Copy action
  const handleCopy = () => {
    navigator.clipboard.writeText(`"${dailyVerse.text}" - ${dailyVerse.reference}`);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Mock Share action
  const handleShare = () => {
    setIsShared(true);
    setTimeout(() => setIsShared(false), 2000);
  };

  // Save Reflection action
  const handleSaveReflection = () => {
    if (!reflectionInput.trim()) return;
    onSaveReflection(reflectionInput);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const weekdays = [
    { name: 'M', active: true },
    { name: 'T', active: true },
    { name: 'W', active: true },
    { name: 'T', active: true },
    { name: 'F', active: true },
    { name: 'S', active: true },
    { name: 'S', active: true, today: true }
  ];

  return (
    <>
      {/* Daily Bible Verse Card */}
      <section className="glass-card verse-card">
        <div className="verse-meta">
          <span>Verse of the Day</span>
          <span>May 20</span>
        </div>
        <p className="verse-text">
          "{dailyVerse.text}"
        </p>
        <span className="verse-ref">{dailyVerse.reference}</span>
        
        <div className="verse-actions">
          {/* Bookmark Button */}
          <button 
            className="verse-action-btn" 
            onClick={onToggleBookmark}
            title={isBookmarked ? "Remove Bookmark" : "Save Verse"}
          >
            <Bookmark size={14} fill={isBookmarked ? "#fff" : "none"} />
            <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
          </button>
          
          {/* Copy Button */}
          <button className="verse-action-btn" onClick={handleCopy} title="Copy Verse">
            {isCopied ? <Check size={14} /> : <Copy size={14} />}
            <span>{isCopied ? 'Copied' : 'Copy'}</span>
          </button>
          
          {/* Share Button */}
          <button className="verse-action-btn" onClick={handleShare} title="Share Verse">
            {isShared ? <Check size={14} /> : <Share2 size={14} />}
            <span>{isShared ? 'Link Copied' : 'Share'}</span>
          </button>
        </div>
      </section>

      {/* Streak Tracker Section */}
      <section className="streak-tracker-horizontal">
        <div style={{ flex: 1 }}>
          <h2 className="home-section-title" style={{ margin: 0, fontSize: '0.95rem' }}>Weekly Journey</h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>You've fed your spirit 7 days in a row!</p>
        </div>
        <div className="streak-dots-container">
          {weekdays.map((day, idx) => (
            <div 
              key={idx} 
              className={`streak-dot ${day.active ? 'active' : ''} ${day.today ? 'today' : ''}`}
              title={day.today ? "Today" : ""}
            >
              <span>{day.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Guided Reflection Card */}
      <section className="glass-card reflection-card">
        <div className="flex items-center gap-2" style={{ color: 'var(--primary)' }}>
          <PenTool size={16} />
          <h2 className="home-section-title" style={{ margin: 0, fontSize: '0.95rem' }}>Daily Reflection</h2>
        </div>
        <p className="reflection-prompt">
          "Jeremiah reminds us that God has plans to give us hope and a future. When you look at your current struggles, how does this promise change your perspective?"
        </p>
        <textarea 
          className="reflection-textarea" 
          placeholder="Pour out your thoughts, insights, or a quiet prayer..."
          value={reflectionInput}
          onChange={(e) => setReflectionInput(e.target.value)}
        />
        <div className="reflection-actions">
          <button className="button-primary" onClick={handleSaveReflection}>
            {isSaved ? <Check size={16} /> : null}
            <span>{isSaved ? 'Reflection Saved!' : 'Save Reflection'}</span>
          </button>
        </div>
      </section>

      {/* Continue Reading Card */}
      <section className="glass-card study-plan-card">
        <div className="plan-progress-circle">
          <svg>
            <circle className="circle-bg" cx="25" cy="25" r="20" />
            <circle 
              className="circle-val" 
              cx="25" 
              cy="25" 
              r="20" 
              strokeDasharray={2 * Math.PI * 20}
              strokeDashoffset={2 * Math.PI * 20 * (1 - 0.6)}
            />
          </svg>
          <span className="progress-percentage">60%</span>
        </div>
        <div style={{ flex: 1 }}>
          <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--primary)', uppercase: 'true' }}>Current Plan</span>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '2px 0 4px 0', color: 'var(--text-primary)' }}>
            Gospel of John: Light & Life
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            Next up: John Chapter 4
          </p>
        </div>
        <button 
          className="header-btn" 
          style={{ width: 36, height: 36, borderRadius: '50%', color: 'var(--primary)', borderColor: 'rgba(201, 124, 93, 0.2)' }}
          onClick={() => setActiveTab('profile')}
          title="Resume Plan"
        >
          <ChevronRight size={18} />
        </button>
      </section>
    </>
  );
}
