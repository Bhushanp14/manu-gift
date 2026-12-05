import { useCallback, useEffect, useRef, useState } from 'react'

const NAV_LINKS = [
  { href: '#netflix', label: 'netflix' },
  { href: '#intro', label: 'intro' },
  { href: '#beginning', label: 'beginning' },
  { href: '#video', label: 'main video' },
  { href: '#credits', label: 'end credits' },
]

const PROFILES = [
  { src: '/media/first-picture.jpeg', label: '1st pic together' },
  { src: '/media/6Months.jpeg', label: '6 Months' },
  { src: '/media/12-months.jpeg', label: 'Proposal Day' },
  { src: '/media/18-months.jpeg', label: '18 Months' },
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
  '/media/popular-1.jpeg',
  '/media/popular-2.jpeg',
  '/media/popular-3.jpeg',
  '/media/popular-4.jpeg',
]

const RECENT_VIDEOS = [
  '/media/recent-1.mp4',
  '/media/recent-2.mp4',
]

const CREDITS_LIST = [
  { role: 'Starring', name: <>Manohar<br />Medhavi</> },
  { role: 'Written by', name: 'God for a beautiful soul' },
  { role: 'Produced by', name: 'Fate,Destiny & a liitle bit of luck' },
  { role: 'Directed by', name: 'Butterfly, Blushes & Spark for each other' },
  { role: 'Cinematography', name: 'Our Camera Roll & Random Selfies' },
  { role: 'Filmet at', name: 'Goregaon & Vasai - Where Our Story Unfolds' },
  { role: 'Chief editor', name: 'Our favorite memories' },
  { role: 'Soundtrack', name: 'Melodies, Laughter & Our Favourite Songs' },
  { role: 'Executive producers', name: 'Dreams & Our Shared Future Plans' },
  { role: 'Technical advisor', name: 'Trust, Faith, Patience & Understanding' },
  { role: 'Special Appearance by', name: 'Our future kids' },
  { role: 'Action & Stunt coordinators', name: 'Our cute fights & Bouncing back stronger' },
  { role: 'Time management', name: 'She: "Mala ghari nay jayacha bro” Me:"Mag lagna kar" ' },
  { role: 'Wardrobe designer', name: 'Each others fashion opinion' },
  { role: 'Chief motivator', name: 'Friends & Each Other' },
  { role: 'Visual Effects', name: 'A Little Magic & A Lot of Love' },
  { role: 'Script Supervisor', name: 'Our Never-Ending Conversation' },
  { role: 'Special thanks', name: 'The entire universe for bringing us together' },
  { role: 'Created by', name: 'Your Mom & Dad for Mana' },
  { role: 'Creative Direction', name: 'Your creative boyfriend' },
  { role: 'Dedicated to', name: 'The girl who makes every ordinary day special' },
  { role: 'Made with love', name: 'Every little efforts for your smile and happiness' },
]

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [showDesc, setShowDesc] = useState(false)
  const [heroMuted, setHeroMuted] = useState(true)
  const [mainPlaying, setMainPlaying] = useState(false)
  const [mainMuted, setMainMuted] = useState(false)
  const [mainProgress, setMainProgress] = useState(0)
  const [creditsFinished, setCreditsFinished] = useState(false)
  const [giftPhase, setGiftPhase] = useState('closed')

  const heroVideoRef = useRef(null)
  const mainVideoRef = useRef(null)
  const creditsSectionRef = useRef(null)
  const creditsRollBoxRef = useRef(null)
  const cardRefs = useRef([])
  const giftTimerRef = useRef(null)

  const muteHero = useCallback(() => {
    const hv = heroVideoRef.current
    if (hv) hv.muted = true
    setHeroMuted(true)
  }, [])

  const startCreditsAnimation = useCallback(() => {
    const cr = creditsSectionRef.current
    if (!cr) return
    cr.classList.remove('run')
    void cr.offsetWidth
    cr.classList.add('run')
  }, [])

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
          if (mv) mv.pause()
          muteHero()
          startCreditsAnimation()
        }
      },
      { threshold: 0.4 }
    )
    if (crBox) rollObserver.observe(crBox)

    return () => {
      cardObserver.disconnect()
      mainObserver.disconnect()
      heroObserver.disconnect()
      rollObserver.disconnect()
      if (giftTimerRef.current) {
        window.clearTimeout(giftTimerRef.current)
      }
    }
  }, [muteHero, startCreditsAnimation])

  const handleHeroSoundToggle = () => {
    const hv = heroVideoRef.current
    const mv = mainVideoRef.current
    if (!hv) return
    hv.muted = !hv.muted
    if (!hv.muted) {
      hv.play().catch(() => {})
      if (mv) mv.pause()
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

  const handleReplayCredits = () => {
    if (giftTimerRef.current) {
      window.clearTimeout(giftTimerRef.current)
      giftTimerRef.current = null
    }
    setCreditsFinished(false)
    setGiftPhase('closed')
    startCreditsAnimation()
  }

  const handleOpenGift = () => {
    if (giftPhase !== 'closed') return
    setGiftPhase('opening')

    giftTimerRef.current = window.setTimeout(() => {
      setGiftPhase('playing')
    }, 650)
  }

  const handleCloseGiftOverlay = () => {
    if (giftTimerRef.current) {
      window.clearTimeout(giftTimerRef.current)
      giftTimerRef.current = null
    }
    setCreditsFinished(false)
    setGiftPhase('closed')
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
            src="/media/recent-3.mp4"  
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
        {RECENT_VIDEOS.map((src, idx) => (
          <div
            key={src}
            className="card recent-video-card"
            ref={(el) => {
              cardRefs.current[idx] = el
            }}
          >
            <video
              muted
              autoPlay
              loop
              playsInline
              preload="metadata"
              src={src}
            />
          </div>
        ))}

        <h2 className="sub">Us with future ones</h2>
        <div
          className="card future-card"
          ref={(el) => {
            cardRefs.current[RECENT_VIDEOS.length] = el
          }}
        >
          <img alt="Us with future ones" src="/media/future-kids.jpeg" />
        </div>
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
            src="/media/recent-3.mp4"
            onPlay={() => {
              setMainPlaying(true)
              muteHero()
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
          <iframe
            src="https://player.cloudinary.com/embed/?cloud_name=mgxgyjwu&public_id=proposal"
            width="640"
            height="360"
            style={{ height: 'auto', width: '100%', aspectRatio: '640 / 360', display: 'block', border: 0 }}
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            title="End credits video"
          />
        </div>
        <div className="cr" id="cr" ref={creditsRollBoxRef}>
          <div
            className="roll"
            onAnimationEnd={(e) => {
              if (e.animationName === 'roll') {
                setGiftPhase('closed')
                setCreditsFinished(true)
              }
            }}
          >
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

      {creditsFinished && (
        <div
          className={`gift-overlay${giftPhase === 'playing' ? ' is-playing' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label="Final gift"
        >
          <button
            type="button"
            className="gift-close"
            onClick={handleCloseGiftOverlay}
          >
            &times; Close
          </button>

          {giftPhase !== 'playing' && (
            <div className="gift-stage">
              <h2 className="gift-title">Here&apos;s the final gift</h2>
              <button
                type="button"
                className="gift-btn"
                onClick={handleOpenGift}
                aria-label="Tap the gift to open"
              >
                <div className={`gift-box${giftPhase === 'opening' ? ' opening' : ''}`}>
                  <div className="gift-lid">
                    <div className="gift-bow"></div>
                  </div>
                  <div className="gift-base"></div>
                </div>
                <span className="gift-hint">Tap to open</span>
              </button>
            </div>
          )}

          {giftPhase === 'playing' && (
            <div className="post-credit-wrap">
              <iframe
                src="https://player.cloudinary.com/embed/?cloud_name=mgxgyjwu&public_id=post-credit"
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen
                title="Post-credit gift video"
              />
            </div>
          )}
        </div>
      )}
    </>
  )
}
