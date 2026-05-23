import React from 'react';
import { Award, BookOpen, Trash2, Copy, Flame, ShieldAlert, Sparkles, BookOpenCheck } from 'lucide-react';

export default function ProfileTab({ 
  bookmarks, 
  onRemoveBookmark, 
  streakCount = 7,
  readingProgress = 60,
  setReadingProgress,
  unlockedMilestones = ['word-explorer'],
  personalPrayers = [] 
}) {
  const answeredPrayersCount = personalPrayers.filter(p => p.answered).length;

  const handleCopy = (verseText, verseRef) => {
    navigator.clipboard.writeText(`"${verseText}" - ${verseRef}`);
    alert("Verse copied to clipboard!");
  };

  // Helper to trigger reading progress increments
  const handleReadChapter = () => {
    const nextProgress = readingProgress + 10;
    if (nextProgress <= 100) {
      setReadingProgress(nextProgress);
    } else {
      setReadingProgress(0); // loops back for testing
    }
  };

  // Milestone list definitions
  const milestoneDefinitions = [
    { id: 'word-explorer', name: 'Word Explorer', desc: 'Read 20%+ of a plan', icon: BookOpen, color: '#6e8a75' },
    { id: 'faith-builder', name: 'Faith Builder', desc: 'Maintain a 5d+ streak', icon: Flame, color: '#e5a93b' },
    { id: 'prayer-warrior', name: 'Prayer Warrior', desc: 'Log 3+ personal prayers', icon: Sparkles, color: '#c97c5d' }
  ];

  return (
    <>
      {/* User Information & spiritual tier card */}
      <section className="glass-card profile-card">
        <div className="profile-avatar-large">
          <span>JD</span>
          <div className="profile-badge-crown" title="Active Faith Member">
            <Award size={12} />
          </div>
        </div>
        <h2 className="profile-name">John Doe</h2>
        <span className="profile-tier" style={{ 
          background: unlockedMilestones.includes('prayer-warrior') ? 'linear-gradient(135deg, var(--streak-gold) 0%, var(--primary) 100%)' : 'var(--secondary-light)',
          color: unlockedMilestones.includes('prayer-warrior') ? '#fff' : 'var(--secondary)'
        }}>
          {unlockedMilestones.includes('prayer-warrior') ? 'Prayer Warrior' : unlockedMilestones.includes('faith-builder') ? 'Faith Builder' : 'Seeker'}
        </span>
      </section>

      {/* Streak & Prayer Statistics */}
      <section className="glass-card stats-grid">
        <div className="stat-box">
          <div className="stat-val">{streakCount}d</div>
          <div className="stat-lbl">Active Streak</div>
        </div>
        <div className="stat-box" style={{ borderLeft: '1px solid var(--card-border)', borderRight: '1px solid var(--card-border)' }}>
          <div className="stat-val">{personalPrayers.length}</div>
          <div className="stat-lbl">Prayers Logged</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">{answeredPrayersCount}</div>
          <div className="stat-lbl">Answered</div>
        </div>
      </section>

      {/* Reward Milestones Badges Grid */}
      <section className="glass-card">
        <h2 className="home-section-title" style={{ fontSize: '0.95rem', marginBottom: '10px' }}>
          Unlocked Milestones ({unlockedMilestones.length} / 3)
        </h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
          {milestoneDefinitions.map((milestone) => {
            const isUnlocked = unlockedMilestones.includes(milestone.id);
            const Icon = milestone.icon;
            return (
              <div 
                key={milestone.id} 
                className="flex items-center gap-4"
                style={{ 
                  background: isUnlocked ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.03)', 
                  border: isUnlocked ? '1px solid var(--card-border)' : '1px solid transparent',
                  padding: '10px 14px', 
                  borderRadius: '14px',
                  opacity: isUnlocked ? 1 : 0.5
                }}
              >
                <div 
                  style={{ 
                    width: '36px', 
                    height: '36px', 
                    borderRadius: '50%', 
                    background: isUnlocked ? milestone.color : '#ccc', 
                    color: '#fff',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center'
                  }}
                >
                  <Icon size={16} />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                    {milestone.name} {isUnlocked ? '🏆' : ''}
                  </h3>
                  <p style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', margin: 0 }}>
                    {milestone.desc}
                  </p>
                </div>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: isUnlocked ? 'var(--primary)' : 'var(--text-secondary)' }}>
                  {isUnlocked ? 'UNLOCKED' : 'LOCKED'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Scripture Study Progress (with click-to-progress interactions) */}
      <section className="glass-card">
        <div className="flex justify-between items-center" style={{ marginBottom: '12px' }}>
          <h2 className="home-section-title" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem', margin: 0 }}>
            <BookOpen size={16} />
            <span>Scripture Study Progress</span>
          </h2>
          {/* Interactive Chapter increment action */}
          <button 
            onClick={handleReadChapter}
            style={{ 
              background: 'var(--primary-light)', 
              color: 'var(--primary)', 
              border: 'none', 
              borderRadius: 'var(--border-radius-pill)', 
              padding: '4px 10px', 
              fontSize: '0.7rem', 
              fontWeight: 700, 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <BookOpenCheck size={12} /> Read Chapter
          </button>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="progress-list-item">
            <span className="progress-label-name" style={{ color: 'var(--text-primary)' }}>Gospel of John</span>
            <div className="progress-bar-container">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${readingProgress}%`, backgroundColor: 'var(--primary)' }}
              />
            </div>
            <span className="progress-label-num">{readingProgress}%</span>
          </div>

          <div className="progress-list-item">
            <span className="progress-label-name" style={{ color: 'var(--text-primary)' }}>Psalms of Peace</span>
            <div className="progress-bar-container">
              <div 
                className="progress-bar-fill" 
                style={{ width: `12%`, backgroundColor: 'var(--secondary)' }}
              />
            </div>
            <span className="progress-label-num">12%</span>
          </div>
        </div>
      </section>

      {/* Saved Verses / Bookmarks */}
      <section className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
        <h2 className="home-section-title" style={{ fontSize: '0.95rem', marginBottom: '12px' }}>
          Saved Scripture & Bookmarks
        </h2>
        
        {bookmarks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            📖 No bookmarks saved yet. Save verses on the Home screen to see them here!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {bookmarks.map((bm) => (
              <div key={bm.id} className="bookmark-item">
                <div className="bookmark-ref-row">
                  <span className="bookmark-ref">{bm.reference}</span>
                  <div className="flex gap-2">
                    {/* Copy bookmark */}
                    <button 
                      className="bookmark-delete-btn" 
                      onClick={() => handleCopy(bm.text, bm.reference)}
                      title="Copy Verse"
                    >
                      <Copy size={12} />
                    </button>
                    {/* Delete bookmark */}
                    <button 
                      className="bookmark-delete-btn" 
                      onClick={() => onRemoveBookmark(bm.id)}
                      title="Delete Saved Verse"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                <p className="bookmark-text">"{bm.text}"</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
