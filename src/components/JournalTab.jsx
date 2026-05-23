import React, { useState } from 'react';
import { BookOpen, Check, Heart, Shield, Share2, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

export default function JournalTab({ 
  personalPrayers, 
  onAddPrayer, 
  onToggleAnswered 
}) {
  const [selectedMood, setSelectedMood] = useState('Peaceful');
  const [showPrompts, setShowPrompts] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState('Write down whatever is on your heart today...');
  const [prayerText, setPrayerText] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const moods = [
    { name: 'Joyful', emoji: '☀️' },
    { name: 'Peaceful', emoji: '🌿' },
    { name: 'Anxious', emoji: '🌧️' },
    { name: 'Seeking', emoji: '🔍' },
    { name: 'Grateful', emoji: '🙏' }
  ];

  const prompts = [
    "What is heavy on your heart that you want to surrender?",
    "List three ways you saw God's grace in your life today.",
    "Write a prayer of intercession for someone you care about.",
    "Reflect on a scripture verse that brought you peace recently.",
    "Write down whatever is on your heart today..."
  ];

  const handlePromptSelect = (prompt) => {
    setSelectedPrompt(prompt);
    setShowPrompts(false);
    // Optional: Pre-fill input if empty
    if (!prayerText) {
      setPrayerText(`Prompt: ${prompt}\n\n`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prayerText.trim()) return;

    onAddPrayer({
      text: prayerText,
      mood: selectedMood,
      isPrivate: isPrivate,
      emoji: moods.find(m => m.name === selectedMood)?.emoji || '🙏'
    });

    setPrayerText('');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="glass-card flex flex-col gap-2">
        <h2 className="home-section-title" style={{ margin: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
          <BookOpen size={18} />
          <span>Write a Prayer</span>
        </h2>

        {/* Mood Selector */}
        <div>
          <h3 className="mood-label">How is your soul today?</h3>
          <div className="mood-grid">
            {moods.map((m) => (
              <button
                key={m.name}
                type="button"
                className={`mood-btn ${selectedMood === m.name ? 'active' : ''}`}
                onClick={() => setSelectedMood(m.name)}
              >
                <span className="mood-emoji">{m.emoji}</span>
                <span className="mood-name">{m.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Guided Prompt Dropdown */}
        <div style={{ position: 'relative' }}>
          <h3 className="mood-label">Need inspiration?</h3>
          <div 
            className="guided-prompt-selector"
            onClick={() => setShowPrompts(!showPrompts)}
          >
            <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '85%' }}>
              {selectedPrompt}
            </span>
            {showPrompts ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
          
          {showPrompts && (
            <div className="guided-prompt-list">
              {prompts.map((p, idx) => (
                <div 
                  key={idx} 
                  className="guided-prompt-item"
                  onClick={() => handlePromptSelect(p)}
                >
                  {p}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Prayer Editor Input */}
        <div className="journal-entry-area">
          <textarea
            className="journal-textarea"
            placeholder="Pour out your heart in prayer... 'Lord, I seek Your presence...'"
            value={prayerText}
            onChange={(e) => setPrayerText(e.target.value)}
            required
          />
        </div>

        {/* Privacy options & Submit */}
        <div className="journal-options-row">
          <label className="share-toggle" title="Private entries are kept only for your eyes">
            <input 
              type="checkbox" 
              checked={isPrivate} 
              onChange={(e) => setIsPrivate(e.target.checked)} 
            />
            {isPrivate ? (
              <span className="flex items-center gap-2" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                <Shield size={14} style={{ color: 'var(--secondary)' }} /> Keep Private
              </span>
            ) : (
              <span className="flex items-center gap-2" style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)' }}>
                <Share2 size={14} /> Share on Community Wall
              </span>
            )}
          </label>

          <button type="submit" className="button-primary">
            {saveSuccess ? <Check size={16} /> : null}
            <span>{saveSuccess ? 'Saved to Diary' : 'Save Prayer'}</span>
          </button>
        </div>
      </form>

      {/* Prayer Diary List */}
      <section style={{ display: 'flex', flexDirection: 'column' }}>
        <h2 className="prayer-diary-title">Prayer Diary</h2>
        
        {personalPrayers.length === 0 ? (
          <div className="text-center" style={{ padding: '30px 10px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            ☀️ Your journal is quiet. Save your first prayer above.
          </div>
        ) : (
          <div className="prayer-diary-list">
            {personalPrayers.map((prayer) => (
              <div 
                key={prayer.id} 
                className={`glass-card diary-card ${prayer.answered ? 'answered' : ''}`}
              >
                <div className="diary-header">
                  <span className="diary-mood-tag">
                    {prayer.emoji} {prayer.mood}
                  </span>
                  <span>{prayer.time}</span>
                </div>

                <p className="diary-text" style={{ whiteSpace: 'pre-line' }}>
                  {prayer.text}
                </p>

                <div className="diary-footer">
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {prayer.isPrivate ? (
                      <><Shield size={12} /> Personal Diary</>
                    ) : (
                      <><Share2 size={12} style={{ color: 'var(--primary)' }} /> Shared with Community</>
                    )}
                  </span>
                  
                  {/* Mark Answered Button */}
                  <button 
                    className={`answer-checkbox-btn ${prayer.answered ? 'active' : ''}`}
                    onClick={() => onToggleAnswered(prayer.id)}
                    title="Mark this prayer as answered by God"
                  >
                    <Check size={12} />
                    <span>{prayer.answered ? 'Answered!' : 'Mark Answered'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
