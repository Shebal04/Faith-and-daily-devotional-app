import React, { useState } from 'react';
import { Heart, Send, MessageCircle, HeartHandshake } from 'lucide-react';

export default function CommunityTab({ 
  communityRequests, 
  onPrayForRequest,
  onAddEncouragement 
}) {
  const [particles, setParticles] = useState([]);
  const [encouragementTexts, setEncouragementTexts] = useState({});
  const [expandedComments, setExpandedComments] = useState({});

  // Micro-animation particle emitter on "Pray" click
  const triggerParticles = (e, requestId) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.width / 2;
    const y = 0;
    
    // Spawn 5 flying heart particles with random offsets
    const newParticles = Array.from({ length: 4 }).map((_, i) => ({
      id: Date.now() + i,
      x: x + (Math.random() * 30 - 15),
      y: y - (Math.random() * 10),
      dx: `${(Math.random() * 80 - 40)}px`,
      dy: `${-(Math.random() * 80 + 40)}px`,
      emoji: ['❤️', '🙏', '✨', '🕊️'][Math.floor(Math.random() * 4)]
    }));

    setParticles(prev => [...prev, ...newParticles.map(p => ({ ...p, requestId }))]);

    // Clean up particles after animation completes
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 800);
  };

  const handlePrayClick = (e, requestId) => {
    triggerParticles(e, requestId);
    onPrayForRequest(requestId);
  };

  const handleSendEncouragement = (e, requestId) => {
    e.preventDefault();
    const text = encouragementTexts[requestId] || '';
    if (!text.trim()) return;

    onAddEncouragement(requestId, text);
    setEncouragementTexts(prev => ({ ...prev, [requestId]: '' }));
  };

  const toggleComments = (requestId) => {
    setExpandedComments(prev => ({ ...prev, [requestId]: !prev[requestId] }));
  };

  return (
    <>
      {/* Intro Header */}
      <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderLeft: '4px solid var(--primary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
          <HeartHandshake size={20} />
          <h2 className="home-section-title" style={{ margin: 0, fontSize: '1rem' }}>Community Prayer Wall</h2>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
          "Bear one another's burdens, and so fulfill the law of Christ." (Galatians 6:2). Reach out your hand in prayer to lift up your brothers and sisters.
        </p>
      </section>

      {/* Community Feed List */}
      <div className="flex flex-col gap-4">
        {communityRequests.map((request) => (
          <div key={request.id} className="glass-card community-card">
            
            {/* Author Row */}
            <div className="community-author-row">
              <div className="community-avatar">
                {request.avatarInitials}
              </div>
              <div style={{ flex: 1 }}>
                <h3 className="community-author-name">{request.author}</h3>
                <span className="community-post-time">{request.timeAgo}</span>
              </div>
              <span className="diary-mood-tag" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                {request.topic}
              </span>
            </div>

            {/* Core Prayer Request content */}
            <p className="community-content">
              {request.text}
            </p>

            {/* Action Row */}
            <div className="community-stats-row">
              <span className="community-prayed-count">
                <Heart size={14} fill={request.hasPrayed ? "var(--heart-rose)" : "none"} color={request.hasPrayed ? "var(--heart-rose)" : "var(--text-secondary)"} />
                <strong>{request.prayCount}</strong> {request.prayCount === 1 ? 'person is' : 'people are'} praying
              </span>

              {/* Interactive Pray Button with absolute-positioned floating particles */}
              <button 
                className={`pray-action-btn ${request.hasPrayed ? 'prayed' : ''}`}
                onClick={(e) => handlePrayClick(e, request.id)}
                title="Lifting this request to God"
              >
                {/* Floating Heart Particles */}
                {particles
                  .filter(p => p.requestId === request.id)
                  .map(p => (
                    <span 
                      key={p.id} 
                      className="heart-particle"
                      style={{ 
                        left: p.x, 
                        top: p.y,
                        '--dx': p.dx,
                        '--dy': p.dy
                      }}
                    >
                      {p.emoji}
                    </span>
                  ))}
                <Heart size={14} fill={request.hasPrayed ? "#fff" : "none"} />
                <span>{request.hasPrayed ? 'Prayed' : 'Pray'}</span>
              </button>
            </div>

            {/* Comment Section Expand Link */}
            <div style={{ borderTop: '1px solid rgba(230, 218, 201, 0.3)', paddingTop: '10px' }}>
              <button 
                onClick={() => toggleComments(request.id)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontWeight: 600 }}
              >
                <MessageCircle size={14} />
                <span>{request.comments.length} Encourage Message{request.comments.length === 1 ? '' : 's'}</span>
              </button>

              {/* Comment Expansion panel */}
              {expandedComments[request.id] && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                  
                  {/* Comments Feed */}
                  {request.comments.map((comment) => (
                    <div 
                      key={comment.id} 
                      style={{ background: 'rgba(255,255,255,0.4)', padding: '8px 12px', borderRadius: '12px', fontSize: '0.75rem', border: '1px solid var(--card-border)' }}
                    >
                      <div className="flex justify-between" style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '3px' }}>
                        <span>{comment.author}</span>
                        <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{comment.timeAgo}</span>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.3 }}>{comment.text}</p>
                    </div>
                  ))}

                  {/* Encouragement Comment Form */}
                  <form 
                    onSubmit={(e) => handleSendEncouragement(e, request.id)}
                    style={{ display: 'flex', gap: '6px', marginTop: '4px' }}
                  >
                    <input 
                      type="text" 
                      placeholder="Type a word of faith or scripture..."
                      value={encouragementTexts[request.id] || ''}
                      onChange={(e) => setEncouragementTexts(prev => ({ ...prev, [request.id]: e.target.value }))}
                      style={{ 
                        flex: 1, 
                        border: '1px solid var(--card-border)', 
                        borderRadius: '16px', 
                        padding: '6px 12px', 
                        fontSize: '0.75rem', 
                        outline: 'none', 
                        background: 'rgba(255,255,255,0.5)'
                      }}
                    />
                    <button 
                      type="submit"
                      style={{ 
                        width: '28px', 
                        height: '28px', 
                        borderRadius: '50%', 
                        background: 'var(--primary)', 
                        color: '#fff', 
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <Send size={12} />
                    </button>
                  </form>
                </div>
              )}
            </div>

          </div>
        ))}
      </div>
    </>
  );
}
