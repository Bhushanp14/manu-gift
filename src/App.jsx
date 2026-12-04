import { useCallback, useEffect, useRef, useState } from 'react'

const NAV_LINKS = [
  { href: '#netflix', label: 'netflix' },
  { href: '#intro', label: 'intro' },
  { href: '#beginning', label: 'beginning' },
  { href: '#video', label: 'main video' },
  { href: '#credits', label: 'end credits' },
]

const PROFILES = [
  { src: '/media/profile-1m.jpg', label: '1 month' },
  { src: '/media/profile-3m.jpg', label: '3 months' },
  { src: '/media/profile-5m.jpg', label: '5 months' },
  { src: '/media/profile-8m.jpg', label: '8 months' },
]

const BROWSE_TABS = [
  { href: '#beginning', label: 'Home' },
  { href: '#beginning', label: 'TV Shows' },
  { href: '#video', label: 'Movies' },
  { href: '#beginning', label: 'New & Popular' },
  { href: '#beginning', label: 'My List' },
  { href: '#credits', label: 'Browse by Languages' },
]

const POPULAR_IMAGES = [
  '/media/popular-1.jpg',
  '/media/popular-2.jpg',
  '/media/popular-3.jpg',
  '/media/popular-4.jpg',
]

const RECENT_IMAGES = [
  '/media/recent-1.jpg',
  '/media/recent-2.jpg',
  '/media/recent-3.jpg',
]

const CREDITS_LIST = [
  { role: 'Starring', name: <>Manohar<br />Medhavi</> },
  { role: 'Written by', name: 'God' },
  { role: 'Produced by', name: 'Fate & destiny' },
  { role: 'Directed by', name: 'Getting blocked & support' },
  { role: 'Photography', name: 'Our camera roll' },
  { role: 'Location', name: 'Nagpada' },
  { role: 'Chief editor', name: 'Our favorite memories' },
  { role: 'Soundtrack', name: 'Melodies of us' },
  { role: 'Executive producers', name: 'Shared future plans' },
  { role: 'Technical advisor', name: 'Honest communication' },
  { role: 'Catering by', name: 'Sarvi’s Keema' },
  { role: 'Stunt coordinators', name: 'Arguments & fights' },
  { role: 'Time management', name: '“Five more minutes”' },
  { role: 'Wardrobe designer', name: 'H&M' },
  { role: 'Chief motivator', name: 'Family & friends' },
  { role: 'VFX & graphics', name: 'Our everyday magic' },
  { role: 'Special thanks', name: 'The entire universe' },
  { role: 'Delivered by', name: 'Mom & Dad, to create you' },
  { role: 'Made by', name: 'Your creative BF' },
]

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [showDesc, setShowDesc] = useState(false)
  const [heroMuted, setHeroMuted] = useState(true)
  const [mainPlaying, setMainPlaying] = useState(false)
  const [mainMuted, setMainMuted] = useState(false)
  const [mainProgress, setMainProgress] = useState(0)
  const [creditsMuted, setCreditsMuted] = useState(true)

  const heroVideoRef = useRef(null)
  const mainVideoRef = useRef(null)
  const creditsVideoRef = useRef(null)
  const creditsSectionRef = useRef(null)
  const creditsRollBoxRef = useRef(null)
  const cardRefs = useRef([])

  const muteHero = useCallback(() => {
    const hv = heroVideoRef.current
    if (hv) hv.muted = true
    setHeroMuted(true)
  }, [])

  const syncCreditsMute = useCallback(() => {
    const cv = creditsVideoRef.current
    if (cv) setCreditsMuted(cv.muted)
  }, [])

  const startCreditsAnimation = useCallback(() => {
    const cr = creditsSectionRef.current
    if (!cr) return
    cr.classList.remove('run')
    void cr.offsetWidth
    cr.classList.add('run')
  }, [])

  const startCreditsPlayback = useCallback(() => {
    const mv = mainVideoRef.current
    const cv = creditsVideoRef.current
    if (mv) mv.pause()
    muteHero()
    if (!cv) return
    cv.muted = false
    cv.play()
      .then(syncCreditsMute)
      .catch(() => {
        cv.muted = true
        cv.play().catch(() => {})
        syncCreditsMute()
      })
  }, [muteHero, syncCreditsMute])

  useEffect(() => {
    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
          }
        })
      },
      { threshold: 0.2 }
    )
    cardRefs.current.forEach((el) => {
      if (el) cardObserver.observe(el)
    })

    const mv = mainVideoRef.current
    const mainObserver = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting && mv) {
          mv.pause()
        }
      },
      { threshold: 0.1 }
    )
    if (mv) mainObserver.observe(mv)

    const hv = heroVideoRef.current
    const heroObserver = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) {
          muteHero()
        }
      },
      { threshold: 0.15 }
    )
    if (hv) heroObserver.observe(hv)

    const crBox = creditsRollBoxRef.current
    const crSection = creditsSectionRef.current
    const rollObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && crSection && !crSection.classList.contains('run')) {
          startCreditsAnimation()
        }
      },
      { threshold: 0.4 }
    )
    if (crBox) rollObserver.observe(crBox)

    const cv = creditsVideoRef.current
    const creditsVideoObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startCreditsPlayback()
        } else if (cv) {
          cv.pause()
        }
      },
      { threshold: 0.35 }
    )
    if (cv) creditsVideoObserver.observe(cv)

    return () => {
      cardObserver.disconnect()
      mainObserver.disconnect()
      heroObserver.disconnect()
      rollObserver.disconnect()
      creditsVideoObserver.disconnect()
    }
  }, [muteHero, startCreditsAnimation, startCreditsPlayback])

  const handleHeroSoundToggle = () => {
    const hv = heroVideoRef.current
    const mv = mainVideoRef.current
    const cv = creditsVideoRef.current
    if (!hv) return
    hv.muted = !hv.muted
    if (!hv.muted) {
      hv.play().catch(() => {})
      if (mv) mv.pause()
      if (cv) cv.pause()
    }
    setHeroMuted(hv.muted)
  }

  const handleMainPlayPause = () => {
    const mv = mainVideoRef.current
    if (!mv) return
    if (mv.paused) {
      mv.play().catch(() => {})
    } else {
      mv.pause()
    }
  }

  const handleMainBack = () => {
    const mv = mainVideoRef.current
    if (mv) mv.currentTime = Math.max(0, mv.currentTime - 5)
  }

  const handleMainForward = () => {
    const mv = mainVideoRef.current
    if (mv) mv.currentTime = Math.min(mv.duration || 0, mv.currentTime + 5)
  }

  const handleMainMuteToggle = () => {
    const mv = mainVideoRef.current
    if (!mv) return
    mv.muted = !mv.muted
    setMainMuted(mv.muted)
  }

  const handleMainSeek = (e) => {
    const mv = mainVideoRef.current
    if (!mv) return
    const rect = e.currentTarget.getBoundingClientRect()
    mv.currentTime = ((e.clientX - rect.left) / rect.width) * (mv.duration || 0)
  }

  const handleCreditsSoundToggle = () => {
    const cv = creditsVideoRef.current
    if (!cv) return
    if (cv.paused || cv.muted) {
      cv.muted = false
      cv.play().catch(() => {})
    } else {
      cv.muted = true
    }
    syncCreditsMute()
  }

  const handleReplayCredits = () => {
    startCreditsAnimation()
    const cv = creditsVideoRef.current
    if (cv) cv.currentTime = 0
    startCreditsPlayback()
  }

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`)
    }
  }

  return (
    <>
      <header>
        <a className="logo" href="#netflix">NETFLIX</a>
        <button id="mb" aria-label="Menu" onClick={() => setMenuOpen(true)}>
          &#9776;
        </button>
      </header>

      <nav
        className={`m${menuOpen ? ' on' : ''}`}
        id="nv"
        onClick={(e) => {
          if (e.target.tagName === 'A') setMenuOpen(false)
        }}
      >
        <button id="x" aria-label="Close" onClick={() => setMenuOpen(false)}>
          &times;
        </button>
        {NAV_LINKS.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <section id="netflix" onClick={() => scrollToSection('intro')}>
        <div className="bars"></div>
        <div className="tap">TAP TO CONTINUE</div>
        <a
          className="go"
          href="#intro"
          aria-label="Next"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            scrollToSection('intro')
          }}
        >
          &#8250;
        </a>
      </section>

      <section id="intro">
        <h1>Who’s watching?</h1>
        <div className="pg">
          {PROFILES.map((profile) => (
            <a key={profile.label} className="pf" href="#beginning">
              <img alt="" src={profile.src} />
              <span>{profile.label}</span>
            </a>
          ))}
        </div>
        <button
          className="mp"
          id="mp"
          onClick={() => {
            window.location.hash = 'beginning'
          }}
        >
          Manage profiles
        </button>
      </section>

      <section id="beginning">
        <div className="tabs">
          {BROWSE_TABS.map((tab) => (
            <a key={tab.label} href={tab.href}>
              {tab.label}
            </a>
          ))}
        </div>

        <div className="hero">
          <video
            ref={heroVideoRef}
            id="hv"
            muted
            loop
            autoPlay
            playsInline
            src="/media/hero.mp4"
          />
          <button id="hs" aria-label="Sound" onClick={handleHeroSoundToggle}>
            {heroMuted ? '\u{1F507} Tap for sound' : '\u{1F50A} Sound on'}
          </button>
          <div>
            <div className="ser">
              <b>N</b> SERIES
            </div>
            <h1>Life of Manohar &amp; Medhavi</h1>
            <button
              className="btn play"
              onClick={() => {
                window.location.hash = 'video'
              }}
            >
              &#9654; Play
            </button>
            <button
              className="btn more"
              id="mi"
              onClick={() => setShowDesc((prev) => !prev)}
            >
              More info
            </button>
            <p id="desc" style={{ display: showDesc ? 'block' : 'none' }}>
              3 years, one love story, and the best episodes are still ahead.
            </p>
          </div>
        </div>

        <h2 className="sub">Popular on Netflix</h2>
        <div className="row">
          {POPULAR_IMAGES.map((src) => (
            <img key={src} alt="" src={src} />
          ))}
        </div>

        <h2 className="sub">Recently Watched</h2>
        {RECENT_IMAGES.map((src, idx) => (
          <div
            key={src}
            className="card"
            ref={(el) => {
              cardRefs.current[idx] = el
            }}
          >
            <img alt="" src={src} />
          </div>
        ))}
      </section>

      <section id="video">
        <h2>Now playing</h2>
        <div className="vid">
          <video
            ref={mainVideoRef}
            id="mv"
            playsInline
            loop
            preload="metadata"
            src="/media/main-video.mp4"
            onPlay={() => {
              setMainPlaying(true)
              muteHero()
              if (creditsVideoRef.current) creditsVideoRef.current.pause()
            }}
            onPause={() => setMainPlaying(false)}
            onTimeUpdate={(e) => {
              const mv = e.currentTarget
              setMainProgress((mv.currentTime / (mv.duration || 1)) * 100)
            }}
          />
        </div>
        <div className="ctl">
          <button id="bk" aria-label="Back 5 seconds" onClick={handleMainBack}>
            &#9198;
          </button>
          <button id="pp" aria-label="Play or pause" onClick={handleMainPlayPause}>
            {mainPlaying ? '\u275A\u275A' : '\u25B6'}
          </button>
          <button id="fw" aria-label="Forward 5 seconds" onClick={handleMainForward}>
            &#9197;
          </button>
          <button id="mu" aria-label="Mute" onClick={handleMainMuteToggle}>
            {mainMuted ? '\u{1F507}' : '\u{1F50A}'}
          </button>
        </div>
        <div className="bar" id="br" onClick={handleMainSeek}>
          <i id="pb" style={{ width: `${mainProgress}%` }}></i>
        </div>
      </section>

      <section id="credits" ref={creditsSectionRef}>
        <h2>End credits</h2>
        <div className="cw">
          <video
            ref={creditsVideoRef}
            id="cv"
            loop
            playsInline
            preload="auto"
            src="/media/credits-video.mp4"
          />
          <button id="snd" aria-label="Sound" onClick={handleCreditsSoundToggle}>
            {creditsMuted ? '\u{1F507} Tap for sound' : '\u{1F50A} Sound on'}
          </button>
        </div>
        <div className="cr" id="cr" ref={creditsRollBoxRef}>
          <div className="roll">
            {CREDITS_LIST.map((item) => (
              <p key={item.role}>
                <span>{item.role}</span>
                <b>{item.name}</b>
              </p>
            ))}
            <p className="fin">Happy Birthday, Medhavi &#127803;</p>
          </div>
        </div>
        <button id="again" onClick={handleReplayCredits}>
          Replay credits
        </button>
      </section>
    </>
  )
}
