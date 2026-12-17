import { useState, useMemo } from 'react';
import {
  Search,
  X,
  Dumbbell,
  ChevronDown,
  ChevronUp,
  Wrench,
  CheckCircle2,
  Wind,
  AlertTriangle,
  Target,
  Play,
  ExternalLink,
  Video,
} from 'lucide-react';
import { equipmentData, MUSCLE_GROUPS } from '../utils/equipmentData';
import { equipmentVideos, getThumbnailUrl } from '../utils/equipmentVideos';
import './Equipment.css';

export default function Equipment() {
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [playingId, setPlayingId] = useState(null);

  const filteredEquipment = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return equipmentData.filter((item) => {
      const matchesGroup =
        selectedGroup === 'All' || item.muscleGroup === selectedGroup;

      if (!matchesGroup) return false;
      if (!q) return true;

      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.muscleGroup.toLowerCase().includes(q) ||
        item.primaryMuscles.toLowerCase().includes(q) ||
        item.secondaryMuscles.toLowerCase().includes(q)
      );
    });
  }, [selectedGroup, searchQuery]);

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
    setPlayingId(null);
  };

  const resetFilters = () => {
    setSelectedGroup('All');
    setSearchQuery('');
    setExpandedId(null);
    setPlayingId(null);
  };

  return (
    <div className="equipment-page">
      {/* Header */}
      <section className="card equipment-header">
        <div>
          <span className="badge-gold">GYM FLOOR GUIDE</span>
          <h1 className="equipment-title">
            Equipment <span className="text-gold">Handbook</span>
          </h1>
          <p className="equipment-subtitle">
            Tap any machine for video form guides, setup, and safety cues.
          </p>
        </div>

        <div className="equipment-count">
          {filteredEquipment.length} of {equipmentData.length} items
        </div>
      </section>

      {/* Search & Muscle Group Filters */}
      <section className="card controls-card">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search machine, cable, chest, legs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search gym equipment"
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="filter-pills" role="tablist" aria-label="Filter by muscle group">
          {MUSCLE_GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              role="tab"
              aria-selected={selectedGroup === group}
              className={`filter-pill ${selectedGroup === group ? 'active' : ''}`}
              onClick={() => {
                setSelectedGroup(group);
                setExpandedId(null);
                setPlayingId(null);
              }}
            >
              {group}
            </button>
          ))}
        </div>
      </section>

      {/* Equipment List */}
      {filteredEquipment.length === 0 ? (
        <section className="card empty-card">
          <p style={{ color: 'var(--text-secondary)' }}>
            No equipment matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <button type="button" className="btn-primary" onClick={resetFilters}>
            Show All Equipment
          </button>
        </section>
      ) : (
        <section className="equipment-grid">
          {filteredEquipment.map((item) => {
            const isExpanded = expandedId === item.id;
            const video = equipmentVideos[item.id];
            const thumbSrc =
              item.image || (video ? getThumbnailUrl(video.videoId) : null);
            const isPlaying = playingId === item.id;

            return (
              <article
                key={item.id}
                className={`card equipment-card ${isExpanded ? 'expanded' : ''}`}
              >
                <button
                  type="button"
                  className="equipment-summary-btn"
                  onClick={() => toggleExpand(item.id)}
                  aria-expanded={isExpanded}
                >
                  <div className="equipment-summary-left">
                    <div className="equipment-thumb">
                      {thumbSrc ? (
                        <img src={thumbSrc} alt={item.name} loading="lazy" />
                      ) : (
                        <Dumbbell size={22} />
                      )}
                    </div>

                    <div className="equipment-meta">
                      <div className="equipment-tags">
                        <span className="tag-muscle">{item.muscleGroup}</span>
                        <span className="tag-category">{item.category}</span>
                        <span className="tag-level">{item.difficulty}</span>
                      </div>
                      <h2 className="equipment-name">{item.name}</h2>
                      <p className="equipment-primary">{item.primaryMuscles}</p>
                    </div>
                  </div>

                  <span className="chevron-wrap" aria-hidden="true">
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </span>
                </button>

                {isExpanded && (
                  <div className="equipment-details">
                    {/* Video Form Guide */}
                    {video && (
                      <div className="video-section">
                        <div className="video-header">
                          <h3 className="detail-block-title" style={{ marginBottom: 0 }}>
                            <Video size={16} className="icon-gold" />
                            <span>Video Form Guide</span>
                          </h3>
                          <a
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="yt-ext-link"
                          >
                            <span>Watch on YouTube</span>
                            <ExternalLink size={13} />
                          </a>
                        </div>

                        <div className="video-frame">
                          {isPlaying ? (
                            <iframe
  className="video-iframe"
  src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1&rel=0`}
  title={video.title}
  referrerPolicy="strict-origin-when-cross-origin"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  allowFullScreen
/>
                          ) : (
                            <button
                              type="button"
                              className="video-poster-btn"
                              onClick={() => setPlayingId(item.id)}
                              aria-label={`Play video guide for ${item.name}`}
                            >
                              <img
                                src={getThumbnailUrl(video.videoId)}
                                alt={video.title}
                                className="video-poster-img"
                              />
                              <div className="video-poster-overlay">
                                <span className="play-circle">
                                  <Play size={24} fill="currentColor" style={{ marginLeft: '3px' }} />
                                </span>
                                <div className="video-caption">
                                  <div className="video-caption-title">{video.title}</div>
                                  <div className="video-caption-channel">{video.channel}</div>
                                </div>
                              </div>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Target Muscles */}
                    <div className="muscles-bar">
                      <div className="muscle-row">
                        <Target size={15} className="icon-blue" style={{ flexShrink: 0 }} />
                        <span className="muscle-label">Primary:</span>
                        <span>{item.primaryMuscles}</span>
                      </div>
                      <div className="muscle-row">
                        <span className="muscle-label">Secondary:</span>
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {item.secondaryMuscles}
                        </span>
                      </div>
                    </div>

                    {/* Quick Setup */}
                    <div>
                      <h3 className="detail-block-title">
                        <Wrench size={16} className="icon-blue" />
                        <span>Quick Setup</span>
                      </h3>
                      <ul className="detail-list">
                        {item.setup.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Step-by-Step How to Use */}
                    <div>
                      <h3 className="detail-block-title">
                        <CheckCircle2 size={16} className="icon-gold" />
                        <span>How to Use (Step-by-Step)</span>
                      </h3>
                      <ol className="detail-list">
                        {item.steps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    {/* Breathing Cue */}
                    <div className="breathing-box">
                      <Wind size={18} className="icon-gold" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong style={{ color: 'var(--gold-bright)' }}>Breathing: </strong>
                        {item.breathing}
                      </div>
                    </div>

                    {/* Common Mistakes */}
                    <div className="mistakes-box">
                      <h3 className="detail-block-title mistakes-title">
                        <AlertTriangle size={16} />
                        <span>Common Mistakes to Avoid</span>
                      </h3>
                      <ul className="mistakes-list">
                        {item.mistakes.map((mistake, idx) => (
                          <li key={idx}>{mistake}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}