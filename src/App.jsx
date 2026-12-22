import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import './App.css';

import whatsappIcon from './image/whatsapp.png';
import facebookIcon from './image/facebook.png';
import youtubeIcon from './image/youtube.webp';
import instagramIcon from './image/insta.png';

const defaultHeroImages = [
  "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80"
];

// Generate 25 default events
const defaultEvents = Array.from({ length: 25 }, (_, index) => ({
  id: index + 1,
  title: `Community Welfare & Medical Outreach Drive #${index + 1}`,
  date: `Batch Date: 1${index % 10}th of Month, 2025-2026`,
  desc: "Successfully conducted free general health screening, distributed prescription opticals to elderly citizens, and provided notebooks to poor students.",
  photos: [
    "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80"
  ]
}));

// Generate 50 default gallery items
const defaultGallery = Array.from({ length: 50 }, (_, index) => {
  const seed = index + 1;
  return {
    id: seed,
    title: `Community Outreach & Medical Camp Memory #${seed}`,
    date: `2025-2026 Batch`,
    photos: [
      `https://picsum.photos/seed/trust${seed}a/400/300`,
      `https://picsum.photos/seed/trust${seed}b/400/300`,
      `https://picsum.photos/seed/trust${seed}c/400/300`
    ]
  };
});

// Generate 8 past events done items for home page
const defaultPastEvents = Array.from({ length: 8 }, (_, index) => ({
  id: index + 1,
  title: `Past Community Drive #${index + 1}`,
  date: `Jan 1${index}, 2026`,
  img: "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=400&q=80"
}));

const ASPECT_PRESETS = [
  { label: 'Free', ratio: null },
  { label: 'Banner (5:1)', ratio: 5 },
  { label: '16:9', ratio: 16 / 9 },
  { label: '4:3', ratio: 4 / 3 },
  { label: '1:1', ratio: 1 }
];

function toYouTubeEmbedUrl(url = "") {
  const trimmed = url.trim();
  if (!trimmed) return "";

  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;

  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;

  const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch) return `https://www.youtube.com/embed/${embedMatch[1]}`;

  const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch) return `https://www.youtube.com/embed/${shortsMatch[1]}`;

  return trimmed;
}

function ImageCropAdjustModal({ isOpen, imageSrc, title, defaultRatio = null, preserveLossless = false, onCancel, onApply }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const dragStateRef = useRef({ dragging: false, startX: 0, startY: 0 });

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ratio, setRatio] = useState(defaultRatio);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!isOpen || !imageSrc) return;
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    setRatio(defaultRatio);
    setLoaded(false);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      setLoaded(true);
    };
    img.src = imageSrc;
  }, [isOpen, imageSrc, defaultRatio]);

  const getCropBox = (canvasWidth, canvasHeight) => {
    const pad = 24;
    const maxW = canvasWidth - pad * 2;
    const maxH = canvasHeight - pad * 2;
    const targetRatio = ratio || (imgRef.current ? imgRef.current.width / imgRef.current.height : 16 / 9);

    let cropW = maxW;
    let cropH = cropW / targetRatio;
    if (cropH > maxH) {
      cropH = maxH;
      cropW = cropH * targetRatio;
    }
    return {
      x: (canvasWidth - cropW) / 2,
      y: (canvasHeight - cropH) / 2,
      w: cropW,
      h: cropH
    };
  };

  useEffect(() => {
    if (!isOpen || !loaded || !canvasRef.current || !imgRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imgRef.current;

    const cw = canvas.width;
    const ch = canvas.height;
    const crop = getCropBox(cw, ch);

    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.translate(cw / 2 + offset.x, ch / 2 + offset.y);
    ctx.rotate((rotation * Math.PI) / 180);
    const fitScale = Math.max(crop.w / img.width, crop.h / img.height);
    const drawW = img.width * fitScale * zoom;
    const drawH = img.height * fitScale * zoom;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.beginPath();
    ctx.rect(0, 0, cw, ch);
    ctx.rect(crop.x + crop.w, crop.y, -crop.w, crop.h);
    ctx.fill('evenodd');

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(crop.x, crop.y, crop.w, crop.h);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 2; i++) {
      const gx = crop.x + (crop.w / 3) * i;
      const gy = crop.y + (crop.h / 3) * i;
      ctx.beginPath();
      ctx.moveTo(gx, crop.y);
      ctx.lineTo(gx, crop.y + crop.h);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(crop.x, gy);
      ctx.lineTo(crop.x + crop.w, gy);
      ctx.stroke();
    }
  }, [isOpen, loaded, zoom, rotation, offset, ratio]);

  if (!isOpen) return null;

  const handlePointerDown = (e) => {
    dragStateRef.current = { dragging: true, startX: e.clientX - offset.x, startY: e.clientY - offset.y };
  };

  const handlePointerMove = (e) => {
    if (!dragStateRef.current.dragging) return;
    setOffset({
      x: e.clientX - dragStateRef.current.startX,
      y: e.clientY - dragStateRef.current.startY
    });
  };

  const handlePointerUp = () => {
    dragStateRef.current.dragging = false;
  };

  const handleApplyCrop = () => {
    if (!canvasRef.current || !imgRef.current) return;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    const crop = getCropBox(canvas.width, canvas.height);

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tctx = tempCanvas.getContext('2d');

    tctx.fillStyle = '#ffffff';
    tctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

    tctx.save();
    tctx.translate(canvas.width / 2 + offset.x, canvas.height / 2 + offset.y);
    tctx.rotate((rotation * Math.PI) / 180);
    const fitScale = Math.max(crop.w / img.width, crop.h / img.height);
    const drawW = img.width * fitScale * zoom;
    const drawH = img.height * fitScale * zoom;
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = 'high';
    tctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    tctx.restore();

    const maxOutW = preserveLossless ? 2400 : ratio && ratio >= 4 ? 1600 : 1000;
    const scaleOut = Math.min(1, maxOutW / crop.w);
    const outCanvas = document.createElement('canvas');
    outCanvas.width = Math.max(1, Math.round(crop.w * scaleOut));
    outCanvas.height = Math.max(1, Math.round(crop.h * scaleOut));
    const octx = outCanvas.getContext('2d');
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(
      tempCanvas,
      crop.x,
      crop.y,
      crop.w,
      crop.h,
      0,
      0,
      outCanvas.width,
      outCanvas.height
    );

    const isPng = preserveLossless || (typeof imageSrc === 'string' && imageSrc.startsWith('data:image/png'));
    const dataUrl = isPng
      ? outCanvas.toDataURL('image/png')
      : outCanvas.toDataURL('image/jpeg', 0.92);
    onApply(dataUrl);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.78)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 3000,
        padding: '12px'
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '10px',
          width: '100%',
          maxWidth: '720px',
          maxHeight: '92vh',
          overflowY: 'auto',
          padding: '18px',
          boxShadow: '0 20px 45px rgba(0, 0, 0, 0.35)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h3 style={{ color: '#1d3557', margin: 0, fontSize: '1.05rem' }}>Crop & Adjust — {title}</h3>
          <button type="button" onClick={onCancel} style={{ border: 'none', background: 'transparent', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
        </div>

        <canvas
          ref={canvasRef}
          width={680}
          height={340}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{
            width: '100%',
            height: 'auto',
            borderRadius: '8px',
            cursor: 'grab',
            touchAction: 'none',
            display: 'block'
          }}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>Aspect:</span>
          {ASPECT_PRESETS.map((preset) => {
            const active = ratio === preset.ratio;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setRatio(preset.ratio);
                  setOffset({ x: 0, y: 0 });
                }}
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  border: '1px solid #94a3b8',
                  background: active ? '#1d3557' : '#f1f5f9',
                  color: active ? '#ffffff' : '#1e293b',
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', marginTop: '14px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#334155', flex: '1 1 220px' }}>
            Zoom ({Math.round(zoom * 100)}%)
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              style={{ flex: 1 }}
            />
          </label>
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #94a3b8', background: '#f8fafc', cursor: 'pointer' }}
          >
            Rotate 90°
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setRotation(0);
              setOffset({ x: 0, y: 0 });
            }}
            style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #94a3b8', background: '#f8fafc', cursor: 'pointer' }}
          >
            Reset
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{ padding: '9px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApplyCrop}
            className="btn primary"
            style={{ padding: '9px 20px', boxShadow: 'none' }}
          >
            Apply Crop & Use Image
          </button>
        </div>
      </div>
    </div>
  );
}

function useSiteData() {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('seeman_trust_master_ultimate_data');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        heroImages: Array.isArray(parsed.heroImages) && parsed.heroImages.length
          ? parsed.heroImages
          : defaultHeroImages,
        impactCards: (parsed.impactCards || []).map((card) => ({
          title: "",
          desc: "",
          youtubeUrl: "",
          ...card,
        })),
        mapEmbedUrl: parsed.mapEmbedUrl || ""
      };
    }

    return {
      topHeaderImg: "",
      trustTitle: "SEEMAN A.DHANRAJ",
      trustSubtitle: "EDUCATIONAL AND MEDICAL TRUST",
      heroImages: defaultHeroImages,
      heroTitle: "EMPOWERING LIVES THROUGH EDUCATION & HEALTHCARE",
      heroTagline: "Supporting underprivileged communities with free medical camps, medicines, and educational opportunities.",

      youtubeEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      impactCards: [
        { title: "EDUCATIONAL PATHWAYS", desc: "Helping poor students reach their full potential.", youtubeUrl: "" },
        { title: "RURAL HEALTH CAMP", desc: "Supporting underprivileged with free medical camps.", youtubeUrl: "" },
        { title: "OPTICAL DRIVE SUCCESS", desc: "Conducting free health checkups, medicine & opticals.", youtubeUrl: "" },
        { title: "COMMUNITY EMPOWERMENT", desc: "Empowering women and celebrating opportunities.", youtubeUrl: "" }
      ],

      pastEvents: defaultPastEvents,

      aboutTitle: "About Seeman A.Dhanaraj Educational And Medical Trust",
      aboutText: "Founded with a noble vision to uplift the underprivileged, our trust is dedicated to bridging societal gaps through robust educational support, regular rural health camps, free medicine distribution, optical care, and impactful community celebrations like Women's Day and Independence Day.",

      initiativesTitle: "Our Initiatives & Programs",
      initiativesText: "We provide comprehensive assistance ranging from educational toolkits and school uniforms to rural medical checkups, free prescription medicines, and optical distribution drives.",

      donateAccountName: "Seeman A.Dhanraj Educational And Medical Trust",
      donateAccountNo: "XXXXXXXXXXXXXX",
      donateIfsc: "XXXX0000XXX",
      donateQrImg: "",
      donateText: "Your contribution directly helps a poor student study or brings life-saving medical care to someone in dire need.",

      contactEmail: "contact@seemanadhanrajtrust.org",
      contactPhone: "+91 8608525464",
      contactAddress: "# 38/48, GopalaPuram, 1st St, Tiru Vi Ka Nagar, Chennai, Tamil Nadu 600082",
      mapEmbedUrl: "",

      events: defaultEvents,
      gallery: defaultGallery
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('seeman_trust_master_ultimate_data', JSON.stringify(data));
    } catch (err) {
      console.warn('localStorage quota reached:', err);
    }
  }, [data]);

  return [data, setData];
}

function FooterContact({ siteData }) {
  const directionsUrl =
    "https://www.google.com/maps/dir//SEEMAN+DHANRAJ+TRUST,+%23+38%2F48,+GopalaPuram,+1st+St,+Tiru+Vi+Ka+Nagar,+Chennai,+Tamil+Nadu+600082/@13.0477773,80.2655838,13z/data=!3m1!4b1!4m8!4m7!1m0!1m5!1m1!1s0x3a52655265177825:0xd8437ef18baf9b56!2m2!1d80.2321028!2d13.1232148?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D";

  const embedSrc =
    siteData.mapEmbedUrl ||
    "https://www.google.com/maps?q=13.1232148,80.2321028&z=16&output=embed";

  return (
    <footer className="footer" id="contact">
      <div className="footer-content">
        <div className="footer-contact-info">
          <h3>Contact Us & Location</h3>
          <p><strong>WhatsApp:</strong> {siteData.contactPhone}</p>
          <p><strong>Email:</strong> {siteData.contactEmail}</p>
          <p><strong>Address:</strong> {siteData.contactAddress}</p>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            className="btn primary"
            style={{ marginTop: '0.75rem', padding: '0.5rem 1.1rem', fontSize: '0.85rem' }}
          >
            Get Directions
          </a>
        </div>
        <div className="footer-map-box">
          <iframe
            title="Trust Location Map"
            src={embedSrc}
            width="100%"
            height="180"
            style={{ border: 0, borderRadius: '6px' }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <div className="footer-bottom-bar">
          <p>&copy; 2026 Seeman A.Dhanraj Educational And Medical Trust. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

function Home({ siteData }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();
  const heroImages = siteData.heroImages;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroImages.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length);

  const mainHighlightEmbedUrl = toYouTubeEmbedUrl(siteData.youtubeEmbedUrl);

  return (
    <div>
      <header className="hero" style={{ backgroundImage: `url(${heroImages[currentSlide] || defaultHeroImages[0]})` }}>
        <div className="hero-overlay" />
        <button className="slider-btn prev" onClick={prevSlide}>&#10094;</button>
        <div className="hero-content">
          <h2>{siteData.heroTitle}</h2>
          <p className="tagline">{siteData.heroTagline}</p>
          <button onClick={() => navigate('/donate')} className="btn primary">DONATE NOW</button>
        </div>
        <button className="slider-btn next" onClick={nextSlide}>&#10095;</button>

        <div className="slider-dots">
          {heroImages.map((_, index) => (
            <span
              key={index}
              className={`dot ${currentSlide === index ? 'active' : ''}`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </header>

      <section className="section impact-section">
        <div className="container">
          <h2>OUR IMPACT & VIDEO HIGHLIGHT</h2>
          <div className="home-youtube-container" style={{ marginBottom: '2.5rem' }}>
            <iframe
              width="100%"
              height="400"
              src={mainHighlightEmbedUrl}
              title="Trust YouTube Video"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ borderRadius: '8px', maxWidth: '800px' }}
            />
          </div>

          <div className="video-grid">
            {siteData.impactCards.map((card, idx) => {
              const cardEmbedUrl = toYouTubeEmbedUrl(card.youtubeUrl);
              return (
                <div key={idx} className="video-card">
                  {cardEmbedUrl ? (
                    <div
                      style={{
                        position: 'relative',
                        paddingBottom: '56.25%',
                        height: 0,
                        overflow: 'hidden',
                        borderRadius: '6px',
                        marginBottom: '0.75rem'
                      }}
                    >
                      <iframe
                        src={cardEmbedUrl}
                        title={card.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%'
                        }}
                      />
                    </div>
                  ) : (
                    <div className="video-thumbnail-placeholder">▶</div>
                  )}
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section events-done-section">
        <div className="container">
          <h2>OUR EVENTS DONE</h2>
          <p className="section-subtitle">A glimpse into our successful community drives and past programs.</p>
          <div className="events-8-grid">
            {siteData.pastEvents.map((ev) => (
              <div key={ev.id} className="event-box-card">
                <div
                  className="event-img-placeholder"
                  style={{
                    backgroundImage: `url(${ev.img})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    color: 'transparent'
                  }}
                >
                  📷 Event Image
                </div>
                <span className="event-box-date">{ev.date}</span>
                <h4>{ev.title}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section events-section">
        <div className="container">
          <h2>UPCOMING EVENTS</h2>
          <div className="event-cards">
            <div className="event-card">
              <span className="event-date">Oct 26, 2026</span>
              <h3>Medical Camp in Village X</h3>
            </div>
            <div className="event-card">
              <span className="event-date">Mar 18, 2026</span>
              <h3>Women's Day Celebration</h3>
            </div>
          </div>
        </div>
      </section>
      <FooterContact siteData={siteData} />
    </div>
  );
}

function AboutPage({ siteData }) {
  return (
    <div className="page-wrapper">
      <div className="page-container">
        <h2>{siteData.aboutTitle}</h2>
        <p>{siteData.aboutText}</p>
      </div>
      <FooterContact siteData={siteData} />
    </div>
  );
}

function InitiativesPage({ siteData }) {
  return (
    <div className="page-wrapper">
      <div className="page-container">
        <h2>{siteData.initiativesTitle}</h2>
        <p style={{ marginBottom: '1.5rem' }}>{siteData.initiativesText}</p>
        <div className="detailed-list">
          <div className="detail-item">
            <h3>📚 Educational Support</h3>
            <p>Providing tuition assistance, school bags, notebooks, and uniforms.</p>
          </div>
          <div className="detail-item">
            <h3>🩺 Medical Camps</h3>
            <p>Offering free clinical checkups and essential medicines in rural areas.</p>
          </div>
          <div className="detail-item">
            <h3>👓 Free Opticals</h3>
            <p>Vision screening and free prescription spectacles for elderly and needy citizens.</p>
          </div>
        </div>
      </div>
      <FooterContact siteData={siteData} />
    </div>
  );
}

function EventImageSlider({ images }) {
  const [currIdx, setCurrIdx] = useState(0);

  const prevPhoto = (e) => {
    e.stopPropagation();
    setCurrIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextPhoto = (e) => {
    e.stopPropagation();
    setCurrIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="event-photo-slider">
      <img src={images[currIdx]} alt="Event slide" className="slider-img" />
      <button className="mini-slide-btn prev-btn" onClick={prevPhoto}>&#10094;</button>
      <button className="mini-slide-btn next-btn" onClick={nextPhoto}>&#10095;</button>
      <div className="mini-dots">
        {images.map((_, i) => (
          <span key={i} className={`mini-dot ${currIdx === i ? 'active' : ''}`} />
        ))}
      </div>
    </div>
  );
}

function EventsPage({ siteData }) {
  return (
    <div className="page-wrapper">
      <div className="page-container">
        <h2>Trust Events & Detailed Lineup (25 Events)</h2>
        <p>Explore our complete timeline of welfare programs. Use arrows on each event photo box to slide through photos.</p>

        <div className="events-lineup">
          {siteData.events.map((ev) => (
            <div key={ev.id} className="event-lineup-card">
              <div className="event-large-img-box">
                <EventImageSlider images={ev.photos} />
              </div>
              <div className="event-lineup-info">
                <span className="event-badge">{ev.date}</span>
                <h3>{ev.title}</h3>
                <p>{ev.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <FooterContact siteData={siteData} />
    </div>
  );
}

function GallerySlider({ images }) {
  const [currIdx, setCurrIdx] = useState(0);

  const prevPhoto = (e) => {
    e.stopPropagation();
    setCurrIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextPhoto = (e) => {
    e.stopPropagation();
    setCurrIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="event-photo-slider">
      <img src={images[currIdx]} alt="Gallery slide" className="slider-img" />
      <button className="mini-slide-btn prev-btn" onClick={prevPhoto}>&#10094;</button>
      <button className="mini-slide-btn next-btn" onClick={nextPhoto}>&#10095;</button>
      <div className="mini-dots">
        {images.map((_, i) => (
          <span key={i} className={`mini-dot ${currIdx === i ? 'active' : ''}`} />
        ))}
      </div>
    </div>
  );
}

function GalleryPage({ siteData }) {
  return (
    <div className="page-wrapper">
      <div className="page-container" style={{ maxWidth: '1200px' }}>
        <h2>Trust Photo Gallery (50 Items)</h2>
        <p>Browse through moments captured across our camps and drives. Slide through 3 photos per item like a shopping app!</p>

        <div className="gallery-grid">
          {siteData.gallery.map((item) => (
            <div key={item.id} className="gallery-item-card">
              <div className="gallery-slider-box">
                <GallerySlider images={item.photos} />
              </div>
              <div className="gallery-caption">
                <span className="gallery-date">{item.date}</span>
                <h4>{item.title}</h4>
              </div>
            </div>
          ))}
        </div>
      </div>
      <FooterContact siteData={siteData} />
    </div>
  );
}

function DonatePage({ siteData }) {
  return (
    <div className="page-wrapper">
      <div className="page-container">
        <h2>Support Our Cause</h2>
        <p>{siteData.donateText}</p>

        <div className="donation-box">
          <h3>Bank Transfer Details & Payment Scanner</h3>
          <p><strong>Account Name:</strong> {siteData.donateAccountName}</p>
          <p><strong>Account Number:</strong> {siteData.donateAccountNo}</p>
          <p><strong>IFSC Code:</strong> {siteData.donateIfsc}</p>

          {siteData.donateQrImg && (
            <div className="qr-container" style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <h4>Scan & Donate (QR / Scanner)</h4>
              <img
                src={siteData.donateQrImg}
                alt="Payment Scanner"
                style={{ maxHeight: '180px', marginTop: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
          )}
        </div>
      </div>
      <FooterContact siteData={siteData} />
    </div>
  );
}

function AdminPage({ siteData, setSiteData }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [cropSession, setCropSession] = useState({
    open: false,
    src: "",
    title: "",
    defaultRatio: null,
    preserveLossless: false,
    targetField: null,
    eventIndex: null,
    photoIndex: null,
    galleryIndex: null,
    pastIndex: null
  });

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === "admin9791") {
      setIsAuthenticated(true);
      setErrorMsg("");
    } else {
      setErrorMsg("Incorrect Password! ");
    }
  };

  const handleTextChange = (e) => {
    const { name, value } = e.target;
    setSiteData(prev => ({ ...prev, [name]: value }));
  };

  const handleHeroImageChange = (index, value) => {
    setSiteData(prev => ({
      ...prev,
      heroImages: prev.heroImages.map((img, i) => (i === index ? value : img))
    }));
  };

  const handleImpactCardChange = (index, field, value) => {
    setSiteData(prev => ({
      ...prev,
      impactCards: prev.impactCards.map((card, i) =>
        i === index ? { ...card, [field]: value } : card
      )
    }));
  };

  const handlePastEventChange = (index, field, value) => {
    setSiteData(prev => ({
      ...prev,
      pastEvents: prev.pastEvents.map((ev, i) =>
        i === index ? { ...ev, [field]: value } : ev
      )
    }));
  };

  const handleEventChange = (index, field, value) => {
    setSiteData(prev => ({
      ...prev,
      events: prev.events.map((ev, i) =>
        i === index ? { ...ev, [field]: value } : ev
      )
    }));
  };

  const handleGalleryChange = (index, field, value) => {
    setSiteData(prev => ({
      ...prev,
      gallery: prev.gallery.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const applyImageToTarget = (result, session) => {
    const { targetField, eventIndex, photoIndex, galleryIndex, pastIndex } = session;
    if (targetField === 'topHeaderImg') {
      setSiteData(prev => ({ ...prev, topHeaderImg: result }));
    } else if (targetField === 'heroImage') {
      setSiteData(prev => ({
        ...prev,
        heroImages: prev.heroImages.map((img, i) => (i === eventIndex ? result : img))
      }));
    } else if (targetField === 'donateQrImg') {
      setSiteData(prev => ({ ...prev, donateQrImg: result }));
    } else if (targetField === 'pastEventImg') {
      setSiteData(prev => ({
        ...prev,
        pastEvents: prev.pastEvents.map((ev, i) =>
          i === pastIndex ? { ...ev, img: result } : ev
        )
      }));
    } else if (targetField === 'eventPhoto') {
      setSiteData(prev => ({
        ...prev,
        events: prev.events.map((ev, i) =>
          i === eventIndex
            ? { ...ev, photos: ev.photos.map((p, pi) => (pi === photoIndex ? result : p)) }
            : ev
        )
      }));
    } else if (targetField === 'galleryPhoto') {
      setSiteData(prev => ({
        ...prev,
        gallery: prev.gallery.map((item, i) =>
          i === galleryIndex
            ? { ...item, photos: item.photos.map((p, pi) => (pi === photoIndex ? result : p)) }
            : item
        )
      }));
    }
  };

  const handleFileUpload = (
    e,
    targetField,
    eventIndex = null,
    photoIndex = null,
    galleryIndex = null,
    pastIndex = null,
    title = "Image",
    defaultRatio = null,
    bypassCrop = false,
    preserveLossless = false
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (bypassCrop) {
        applyImageToTarget(reader.result, {
          targetField,
          eventIndex,
          photoIndex,
          galleryIndex,
          pastIndex
        });
        return;
      }

      setCropSession({
        open: true,
        src: reader.result,
        title,
        defaultRatio,
        preserveLossless,
        targetField,
        eventIndex,
        photoIndex,
        galleryIndex,
        pastIndex
      });
    };
    reader.readAsDataURL(file);
  };

  const openCropForExisting = (
    src,
    targetField,
    eventIndex = null,
    photoIndex = null,
    galleryIndex = null,
    pastIndex = null,
    title = "Image",
    defaultRatio = null,
    preserveLossless = false
  ) => {
    if (!src) return;
    setCropSession({
      open: true,
      src,
      title,
      defaultRatio,
      preserveLossless,
      targetField,
      eventIndex,
      photoIndex,
      galleryIndex,
      pastIndex
    });
  };

  const handleSaveAll = (e) => {
    e.preventDefault();
    setSuccessMsg("All changes saved successfully! Website updated live.");
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  if (!isAuthenticated) {
    return (
      <div className="page-wrapper">
        <div className="admin-login-container">
          <h2>🔒 Admin Portal Login</h2>
          <p>Enter your password to access the master content management system.</p>
          <form onSubmit={handleLogin} className="admin-login-form">
            <input
              type="password"
              placeholder="Enter Admin Password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              required
            />
            <button type="submit" className="btn primary">Login</button>
            {errorMsg && <p className="error-text">{errorMsg}</p>}
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <ImageCropAdjustModal
        isOpen={cropSession.open}
        imageSrc={cropSession.src}
        title={cropSession.title}
        defaultRatio={cropSession.defaultRatio}
        preserveLossless={cropSession.preserveLossless}
        onCancel={() => setCropSession(prev => ({ ...prev, open: false }))}
        onApply={(croppedDataUrl) => {
          applyImageToTarget(croppedDataUrl, cropSession);
          setCropSession(prev => ({ ...prev, open: false }));
        }}
      />

      <div className="admin-dashboard-container" style={{ maxWidth: '1000px' }}>
        <h2>⚙️ Master Website Content Management Admin</h2>
        <p>Edit every single word, heading, video link, and crop/adjust any image slot across all 25 events, 50 gallery items, 8 past events, donation details, and header banner.</p>

        {successMsg && <div className="success-banner">{successMsg}</div>}

        <form onSubmit={handleSaveAll} className="admin-form">
          <div className="admin-section-box">
            <h3>1. Trust Header Banner & Logo</h3>
            <p style={{ fontSize: '0.85rem', color: '#475569' }}>
              Uploaded directly at original quality so text and logos stay crisp. Use Crop / Adjust only if you want to trim.
            </p>
            {siteData.topHeaderImg && (
              <div style={{ margin: '10px 0' }}>
                <img
                  src={siteData.topHeaderImg}
                  alt="Header Preview"
                  style={{ maxWidth: '100%', height: 'auto', display: 'block', borderRadius: '4px' }}
                />
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() =>
                      openCropForExisting(
                        siteData.topHeaderImg,
                        'topHeaderImg',
                        null,
                        null,
                        null,
                        null,
                        'Header Banner (Optional)',
                        null,
                        true
                      )
                    }
                    style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #94a3b8', background: '#fff', cursor: 'pointer' }}
                  >
                    Crop / Adjust (Optional)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSiteData(prev => ({ ...prev, topHeaderImg: '' }))}
                    style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer' }}
                  >
                    Remove Banner
                  </button>
                </div>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                handleFileUpload(e, 'topHeaderImg', null, null, null, null, 'Header Banner', null, true, true)
              }
            />

            <label style={{ marginTop: '10px' }}>Trust Title Name:</label>
            <input type="text" name="trustTitle" value={siteData.trustTitle} onChange={handleTextChange} />
            <label>Trust Subtitle:</label>
            <input type="text" name="trustSubtitle" value={siteData.trustSubtitle} onChange={handleTextChange} />
          </div>

          <div className="admin-section-box">
            <h3>2. Home Page Hero & YouTube Video</h3>
            <label>Hero Heading:</label>
            <input type="text" name="heroTitle" value={siteData.heroTitle} onChange={handleTextChange} />
            <label>Hero Tagline:</label>
            <textarea name="heroTagline" value={siteData.heroTagline} onChange={handleTextChange} rows="2" />
            <label style={{ marginTop: '10px' }}>YouTube Embed / Watch URL (e.g. https://www.youtube.com/watch?v=VIDEO_ID):</label>
            <input type="text" name="youtubeEmbedUrl" value={siteData.youtubeEmbedUrl} onChange={handleTextChange} />

            <div style={{ marginTop: '14px' }}>
              <h4>Hero Slider Images (Replaceable & Croppable Slots)</h4>
              {siteData.heroImages.map((imgUrl, idx) => (
                <div key={idx} className="admin-sub-box">
                  <h4>Hero Slide #{idx + 1}</h4>
                  {imgUrl && (
                    <div style={{ marginBottom: '8px' }}>
                      <img
                        src={imgUrl}
                        alt={`Hero Slide ${idx + 1}`}
                        style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '6px' }}
                      />
                      <button
                        type="button"
                        onClick={() => openCropForExisting(imgUrl, 'heroImage', idx, null, null, null, `Hero Slide #${idx + 1}`, 16 / 9)}
                        style={{ marginTop: '6px', padding: '5px 10px', borderRadius: '4px', border: '1px solid #94a3b8', background: '#fff', cursor: 'pointer' }}
                      >
                        Crop / Adjust Slide #{idx + 1}
                      </button>
                    </div>
                  )}
                  <label>Upload Replacement Image:</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'heroImage', idx, null, null, null, `Hero Slide #${idx + 1}`, 16 / 9)}
                  />
                  <label style={{ marginTop: '6px' }}>Or Paste Image URL:</label>
                  <input
                    type="text"
                    value={imgUrl}
                    onChange={(e) => handleHeroImageChange(idx, e.target.value)}
                  />
                </div>
              ))}
              <button
                type="button"
                className="btn primary"
                style={{ marginTop: '8px', backgroundColor: '#475569' }}
                onClick={() => setSiteData(prev => ({ ...prev, heroImages: defaultHeroImages }))}
              >
                Reset Default Hero Images
              </button>
            </div>
          </div>

          <div className="admin-section-box">
            <h3>3. Home Impact Cards (4 Cards)</h3>
            {siteData.impactCards.map((card, idx) => (
              <div key={idx} className="admin-sub-box">
                <h4>Impact Card #{idx + 1}</h4>
                <label>Title:</label>
                <input type="text" value={card.title} onChange={(e) => handleImpactCardChange(idx, 'title', e.target.value)} />
                <label>Description:</label>
                <input type="text" value={card.desc} onChange={(e) => handleImpactCardChange(idx, 'desc', e.target.value)} />
                <label>YouTube Video Link:</label>
                <input
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  value={card.youtubeUrl || ""}
                  onChange={(e) => handleImpactCardChange(idx, 'youtubeUrl', e.target.value)}
                />
              </div>
            ))}
          </div>

          <div className="admin-section-box">
            <h3>4. Home "Our Events Done" (8 Slots)</h3>
            {siteData.pastEvents.map((pev, idx) => (
              <div key={pev.id} className="admin-sub-box">
                <h4>Past Event #{pev.id}</h4>
                <label>Title:</label>
                <input type="text" value={pev.title} onChange={(e) => handlePastEventChange(idx, 'title', e.target.value)} />
                <label>Date:</label>
                <input type="text" value={pev.date} onChange={(e) => handlePastEventChange(idx, 'date', e.target.value)} />
                {pev.img && (
                  <div style={{ marginTop: '6px' }}>
                    <img src={pev.img} alt={pev.title} style={{ maxHeight: '90px', borderRadius: '4px' }} />
                    <button
                      type="button"
                      onClick={() => openCropForExisting(pev.img, 'pastEventImg', null, null, null, idx, `Past Event #${pev.id}`, 4 / 3)}
                      style={{ display: 'block', marginTop: '4px', padding: '4px 9px', borderRadius: '4px', border: '1px solid #94a3b8', background: '#fff', cursor: 'pointer' }}
                    >
                      Crop / Adjust
                    </button>
                  </div>
                )}
                <label style={{ marginTop: '6px' }}>Upload Image:</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'pastEventImg', null, null, null, idx, `Past Event #${pev.id}`, 4 / 3)}
                />
              </div>
            ))}
          </div>

          <div className="admin-section-box">
            <h3>5. About Us & Initiatives Pages</h3>
            <label>About Page Heading:</label>
            <input type="text" name="aboutTitle" value={siteData.aboutTitle} onChange={handleTextChange} />
            <label>About Page Text:</label>
            <textarea name="aboutText" value={siteData.aboutText} onChange={handleTextChange} rows="3" />
            <label style={{ marginTop: '10px' }}>Initiatives Page Heading:</label>
            <input type="text" name="initiativesTitle" value={siteData.initiativesTitle} onChange={handleTextChange} />
            <label>Initiatives Page Text:</label>
            <textarea name="initiativesText" value={siteData.initiativesText} onChange={handleTextChange} rows="3" />
          </div>

          <div className="admin-section-box">
            <h3>6. Donation Page & Payment QR Scanner</h3>
            <label>Account Name:</label>
            <input type="text" name="donateAccountName" value={siteData.donateAccountName} onChange={handleTextChange} />
            <label>Account Number:</label>
            <input type="text" name="donateAccountNo" value={siteData.donateAccountNo} onChange={handleTextChange} />
            <label>IFSC Code:</label>
            <input type="text" name="donateIfsc" value={siteData.donateIfsc} onChange={handleTextChange} />
            <label>Donation Message Text:</label>
            <textarea name="donateText" value={siteData.donateText} onChange={handleTextChange} rows="2" />

            <p style={{ marginTop: '10px' }}><strong>Upload Payment Scanner / QR Code Image:</strong></p>
            {siteData.donateQrImg && (
              <div style={{ margin: '8px 0' }}>
                <img src={siteData.donateQrImg} alt="QR Preview" style={{ maxHeight: '120px', borderRadius: '4px' }} />
                <button
                  type="button"
                  onClick={() => openCropForExisting(siteData.donateQrImg, 'donateQrImg', null, null, null, null, 'Donation QR', 1)}
                  style={{ display: 'block', marginTop: '6px', padding: '5px 10px', borderRadius: '4px', border: '1px solid #94a3b8', background: '#fff', cursor: 'pointer' }}
                >
                  Crop / Adjust QR
                </button>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileUpload(e, 'donateQrImg', null, null, null, null, 'Donation QR', 1)}
            />
          </div>

          <div className="admin-section-box">
            <h3>7. Contact & Footer Information</h3>
            <label>Contact Phone / WhatsApp:</label>
            <input type="text" name="contactPhone" value={siteData.contactPhone} onChange={handleTextChange} />
            <label>Contact Email:</label>
            <input type="text" name="contactEmail" value={siteData.contactEmail} onChange={handleTextChange} />
            <label>Trust Address:</label>
            <input type="text" name="contactAddress" value={siteData.contactAddress} onChange={handleTextChange} />
            <label>Google Maps Embed URL (optional):</label>
            <input
              type="text"
              name="mapEmbedUrl"
              placeholder="https://www.google.com/maps/embed?pb=..."
              value={siteData.mapEmbedUrl || ""}
              onChange={handleTextChange}
            />
          </div>

          <div className="admin-section-box">
            <h3>8. Events Manager (All 25 Slots Editable)</h3>
            <p>Customize each event's name, date, description, and crop/upload its 3 slider photos:</p>
            {siteData.events.map((ev, idx) => (
              <div key={ev.id} className="admin-sub-box">
                <h4>Event Slot #{ev.id}</h4>
                <label>Title:</label>
                <input type="text" value={ev.title} onChange={(e) => handleEventChange(idx, 'title', e.target.value)} />
                <label>Date:</label>
                <input type="text" value={ev.date} onChange={(e) => handleEventChange(idx, 'date', e.target.value)} />
                <label>Description:</label>
                <input type="text" value={ev.desc} onChange={(e) => handleEventChange(idx, 'desc', e.target.value)} />

                <div style={{ marginTop: '8px' }}>
                  {[0, 1, 2].map((photoIdx) => (
                    <div key={photoIdx} style={{ marginTop: '6px' }}>
                      <label>Upload Slider Photo {photoIdx + 1}:</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'eventPhoto', idx, photoIdx, null, null, `Event #${ev.id} Photo ${photoIdx + 1}`, 4 / 3)}
                      />
                      {ev.photos?.[photoIdx] && (
                        <button
                          type="button"
                          onClick={() => openCropForExisting(ev.photos[photoIdx], 'eventPhoto', idx, photoIdx, null, null, `Event #${ev.id} Photo ${photoIdx + 1}`, 4 / 3)}
                          style={{ marginTop: '3px', padding: '3px 8px', borderRadius: '4px', border: '1px solid #94a3b8', background: '#fff', fontSize: '0.8rem', cursor: 'pointer' }}
                        >
                          Crop Photo {photoIdx + 1}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="admin-section-box">
            <h3>9. Gallery Manager (All 50 Slots Editable)</h3>
            <p>Customize gallery item titles, dates, and crop/upload their 3 slider photos:</p>
            {siteData.gallery.map((item, idx) => (
              <div key={item.id} className="admin-sub-box">
                <h4>Gallery Slot #{item.id}</h4>
                <label>Title Heading:</label>
                <input type="text" value={item.title} onChange={(e) => handleGalleryChange(idx, 'title', e.target.value)} />
                <label>Date:</label>
                <input type="text" value={item.date} onChange={(e) => handleGalleryChange(idx, 'date', e.target.value)} />

                <div style={{ marginTop: '8px' }}>
                  {[0, 1, 2].map((photoIdx) => (
                    <div key={photoIdx} style={{ marginTop: '6px' }}>
                      <label>Upload Photo {photoIdx + 1}:</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'galleryPhoto', null, photoIdx, idx, null, `Gallery #${item.id} Photo ${photoIdx + 1}`, 4 / 3)}
                      />
                      {item.photos?.[photoIdx] && (
                        <button
                          type="button"
                          onClick={() => openCropForExisting(item.photos[photoIdx], 'galleryPhoto', null, photoIdx, idx, null, `Gallery #${item.id} Photo ${photoIdx + 1}`, 4 / 3)}
                          style={{ marginTop: '3px', padding: '3px 8px', borderRadius: '4px', border: '1px solid #94a3b8', background: '#fff', fontSize: '0.8rem', cursor: 'pointer' }}
                        >
                          Crop Photo {photoIdx + 1}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button type="submit" className="btn primary save-btn">Save All Changes</button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [siteData, setSiteData] = useSiteData();

  return (
    <Router>
      <div className="trust-app">
        <header className="top-header">
          <div className="top-header-container">
            {siteData.topHeaderImg ? (
              <div className="custom-header-banner">
                <img
                  src={siteData.topHeaderImg}
                  alt="Trust Header Banner"
                  className="custom-header-banner-img"
                />
              </div>
            ) : (
              <>
                <div className="logo-box-square">
                  <span>LOGO</span>
                </div>
                <div className="brand-text">
                  <h1 className="trust-title">{siteData.trustTitle}</h1>
                  <span className="trust-subtitle">{siteData.trustSubtitle}</span>
                </div>
              </>
            )}
          </div>
        </header>

        <nav className="navbar">
          <div className="nav-container">
            <ul className="nav-links">
              <li><Link to="/">HOME</Link></li>
              <li><Link to="/about">ABOUT US</Link></li>
              <li><Link to="/initiatives">OUR INITIATIVES</Link></li>
              <li><Link to="/events">EVENTS</Link></li>
              <li><Link to="/gallery">GALLERY</Link></li>
              <li><Link to="/donate">DONATE</Link></li>
              <li><a href="#contact">CONTACT</a></li>
            </ul>

            <div className="nav-social-icons">
              <a href="https://wa.me/918608525464" target="_blank" rel="noreferrer" title="WhatsApp">
                <img src={whatsappIcon} alt="WhatsApp" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" title="Facebook">
                <img src={facebookIcon} alt="Facebook" />
              </a>
              <a href="https://www.youtube.com/@seemandhanrajtrust5056" target="_blank" rel="noreferrer" title="YouTube">
                <img src={youtubeIcon} alt="YouTube" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" title="Instagram">
                <img src={instagramIcon} alt="Instagram" />
              </a>
            </div>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Home siteData={siteData} />} />
          <Route path="/about" element={<AboutPage siteData={siteData} />} />
          <Route path="/initiatives" element={<InitiativesPage siteData={siteData} />} />
          <Route path="/events" element={<EventsPage siteData={siteData} />} />
          <Route path="/gallery" element={<GalleryPage siteData={siteData} />} />
          <Route path="/donate" element={<DonatePage siteData={siteData} />} />
          <Route path="/admin" element={<AdminPage siteData={siteData} setSiteData={setSiteData} />} />
        </Routes>
      </div>
    </Router>
  );
}