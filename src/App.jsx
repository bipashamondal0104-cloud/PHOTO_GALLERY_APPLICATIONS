import { useEffect, useMemo, useRef, useState } from "react";

const DEMO_PHOTOS = [
  {
    id: "demo-1",
    title: "Golden hour, Big Sur",
    date: "October 18, 2025",
    src: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85",
    favorite: true,
    category: "Travel",
  },
  {
    id: "demo-2",
    title: "A quiet morning",
    date: "October 12, 2025",
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=85",
    favorite: false,
    category: "Nature",
  },
  {
    id: "demo-3",
    title: "Somewhere in the city",
    date: "September 29, 2025",
    src: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1000&q=85",
    favorite: false,
    category: "Travel",
  },
  {
    id: "demo-4",
    title: "Sunday at the coast",
    date: "September 21, 2025",
    src: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85",
    favorite: true,
    category: "Nature",
  },
  {
    id: "demo-5",
    title: "Little moments",
    date: "September 14, 2025",
    src: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1000&q=85",
    favorite: false,
    category: "Everyday",
  },
  {
    id: "demo-6",
    title: "The long way home",
    date: "August 30, 2025",
    src: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1000&q=85",
    favorite: false,
    category: "Travel",
  },
  {
    id: "demo-7",
    title: "Into the blue",
    date: "August 19, 2025",
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=85",
    favorite: true,
    category: "Nature",
  },
  {
    id: "demo-8",
    title: "Weekend light",
    date: "August 07, 2025",
    src: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1000&q=85",
    favorite: false,
    category: "Everyday",
  },
  {
    id: "demo-9",
    title: "A little escape",
    date: "July 25, 2025",
    src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85",
    favorite: false,
    category: "Travel",
  },
];

let sessionRequest;

function Icon({ name, size = 20, strokeWidth = 1.8 }) {
  const paths = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
    heart: <path d="M20.5 8.7c0 4.1-8.5 10.1-8.5 10.1S3.5 12.8 3.5 8.7a4.4 4.4 0 0 1 8.5-1.6 4.4 4.4 0 0 1 8.5 1.6Z" />,
    album: <><rect x="3" y="5" width="16" height="15" rx="2.5" /><path d="M7 3.5h12a2 2 0 0 1 2 2v12M7 10h8M7 14h5" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
    upload: <><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" /><path d="M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    camera: <><path d="M4 7.5h3l1.5-2h7l1.5 2h3A1.5 1.5 0 0 1 21.5 9v9a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5Z" /><circle cx="12" cy="13" r="3.5" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {paths[name] || paths.grid}
    </svg>
  );
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, { credentials: "same-origin", ...options });
  } catch {
    throw new Error("Cannot reach the photo API. Start the PHP server at localhost:8000, then refresh this page.");
  }
  const body = await response.text();
  let data = {};
  try {
    data = body ? JSON.parse(body) : {};
  } catch {
    if (!response.ok && /proxy error|internal server error/i.test(body)) {
      throw new Error("The PHP API is not responding. Start the PHP server at localhost:8000, then try again.");
    }
    if (!response.ok) {
      throw new Error(`The API request failed (${response.status}). Check that the PHP API is running.`);
    }
    throw new Error("The API returned an invalid response. Check the PHP server.");
  }
  if (!response.ok) {
    const error = new Error(data.error || `The API request failed (${response.status}). Please try again.`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function getSession() {
  if (!sessionRequest) {
    sessionRequest = request("/api/me").finally(() => {
      sessionRequest = null;
    });
  }
  return sessionRequest;
}

function AccountMenu({ user, placement, onSignOut }) {
  return (
    <div className={`account-menu ${placement}`} role="menu" aria-label="Account options">
      <div className="account-menu-user">
        <strong>{user.name}</strong>
        <span>{user.email}</span>
      </div>
      <button className="account-menu-logout" role="menuitem" onClick={onSignOut}>
        <Icon name="logout" size={17} />
        <span>Log out</span>
      </button>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [csrfToken, setCsrfToken] = useState("");
  const [photos, setPhotos] = useState(DEMO_PHOTOS);
  const [albums, setAlbums] = useState([]);
  const [activeView, setActiveView] = useState("all");
  const [activeAlbum, setActiveAlbum] = useState(null);
  const [search, setSearch] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("register");
  const [albumOpen, setAlbumOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);
  const [backendOnline, setBackendOnline] = useState(true);
  const [accountMenu, setAccountMenu] = useState(null);
  const uploadRef = useRef(null);
  const searchInputRef = useRef(null);
  const headerAccountRef = useRef(null);
  const sidebarAccountRef = useRef(null);

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(notify.timeout);
    notify.timeout = window.setTimeout(() => setToast(""), 3200);
  };

  const loadLibrary = async () => {
    try {
      const [photoResult, albumResult] = await Promise.all([
        request("/api/photos"),
        request("/api/albums"),
      ]);
      setPhotos(photoResult.photos);
      setAlbums(albumResult.albums);
      setBackendOnline(true);
    } catch (error) {
      setBackendOnline(false);
      notify(error.message);
    }
  };

  useEffect(() => {
    getSession()
      .then((data) => {
        setUser(data.user);
        setCsrfToken(data.csrfToken || "");
        setBackendOnline(true);
        if (data.user) loadLibrary();
      })
      .catch(() => setBackendOnline(false));
  }, []);

  useEffect(() => {
    const handleSearchShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleSearchShortcut);
    return () => window.removeEventListener("keydown", handleSearchShortcut);
  }, []);

  useEffect(() => {
    if (!accountMenu) return undefined;
    const handlePointerDown = (event) => {
      const container = accountMenu === "header" ? headerAccountRef.current : sidebarAccountRef.current;
      if (container && !container.contains(event.target)) setAccountMenu(null);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setAccountMenu(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenu]);

  const displayedPhotos = useMemo(() => {
    let result = photos;
    if (activeView === "favorites") result = result.filter((photo) => photo.favorite);
    if (activeView === "album" && activeAlbum) {
      result = result.filter((photo) => String(photo.album_id) === String(activeAlbum.id));
    }
    if (search.trim()) {
      const query = search.trim().toLowerCase();
      result = result.filter((photo) => `${photo.title} ${photo.category || ""}`.toLowerCase().includes(query));
    }
    return result;
  }, [photos, activeView, activeAlbum, search]);

  const pageTitle = activeView === "favorites" ? "Your favorites" : activeView === "album" ? activeAlbum?.name : "All photos";

  const signIn = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const path = `/api/${authMode === "register" ? "register" : "login"}`;
      let token = csrfToken;
      if (!token) {
        const session = await getSession();
        token = session.csrfToken || "";
        if (!token) throw new Error("Could not initialize a sign-in session. Refresh the page and try again.");
        setCsrfToken(token);
      }

      const submit = (csrf) => request(path, {
        method: "POST",
        headers: { "X-CSRF-Token": csrf },
        body: form,
      });
      let data;
      try {
        data = await submit(token);
      } catch (error) {
        if (error.status !== 403) throw error;
        const session = await getSession();
        token = session.csrfToken || "";
        if (!token) throw error;
        setCsrfToken(token);
        data = await submit(token);
      }
      setUser(data.user);
      setCsrfToken(data.csrfToken || csrfToken);
      setAuthOpen(false);
      await loadLibrary();
      notify(authMode === "register" ? "Your account is ready. Welcome to Stillframe!" : "Welcome back.");
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    try {
      await request("/api/logout", { method: "POST", headers: { "X-CSRF-Token": csrfToken } });
      setUser(null);
      setCsrfToken("");
      setAccountMenu(null);
      setPhotos(DEMO_PHOTOS);
      setAlbums([]);
      setActiveView("all");
      setActiveAlbum(null);
      notify("You have been signed out.");
    } catch (error) {
      notify(error.message);
    }
  };

  const toggleFavorite = async (photo) => {
    if (!user || String(photo.id).startsWith("demo-")) {
      setPhotos((current) => current.map((item) => item.id === photo.id ? { ...item, favorite: !item.favorite } : item));
      if (!user) notify("Sign in to save favorites to your library.");
      return;
    }
    try {
      const data = await request(`/api/photos/${photo.id}/favorite`, {
        method: "PATCH",
        headers: { "X-CSRF-Token": csrfToken },
      });
      setPhotos((current) => current.map((item) => item.id === photo.id ? { ...item, favorite: data.favorite } : item));
    } catch (error) {
      notify(error.message);
    }
  };

  const uploadPhotos = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    if (!user) {
      setAuthOpen(true);
      setAuthMode("register");
      notify("Create an account or sign in before uploading photos.");
      event.target.value = "";
      return;
    }
    const form = new FormData();
    files.forEach((file) => form.append("images[]", file));
    if (activeView === "album" && activeAlbum) form.append("album_id", activeAlbum.id);
    setBusy(true);
    try {
      const data = await request("/api/photos", {
        method: "POST",
        headers: { "X-CSRF-Token": csrfToken },
        body: form,
      });
      setPhotos((current) => [...data.photos, ...current]);
      notify(`${data.photos.length} photo${data.photos.length === 1 ? "" : "s"} added to your library.`);
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  };

  const createAlbum = async (event) => {
    event.preventDefault();
    if (!user) {
      setAlbumOpen(false);
      setAuthOpen(true);
      setAuthMode("register");
      notify("Sign in to create albums.");
      return;
    }
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const data = await request("/api/albums", {
        method: "POST",
        headers: { "X-CSRF-Token": csrfToken },
        body: form,
      });
      setAlbums((current) => [data.album, ...current]);
      setAlbumOpen(false);
      notify(`“${data.album.name}” album created.`);
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  };

  const showPhotos = (view, album = null) => {
    setActiveView(view);
    setActiveAlbum(album);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); showPhotos("all"); }}>
          <span className="brand-mark"><Icon name="camera" size={21} /></span>
          <span>Selfframe<span className="brand-period">.</span></span>
        </a>

        <div className="sidebar-label">LIBRARY</div>
        <nav className="side-nav" aria-label="Photo library">
          <button className={`nav-item ${activeView === "all" ? "active" : ""}`} onClick={() => showPhotos("all")}>
            <Icon name="grid" /><span>All photos</span><span className="nav-count">{photos.length}</span>
          </button>
          <button className={`nav-item ${activeView === "favorites" ? "active" : ""}`} onClick={() => showPhotos("favorites")}>
            <Icon name="heart" /><span>Favorites</span>
          </button>
        </nav>

        <div className="albums-heading">
          <div className="sidebar-label">YOUR ALBUMS</div>
          <button className="icon-button small-icon" aria-label="Create an album" onClick={() => setAlbumOpen(true)}><Icon name="plus" size={17} /></button>
        </div>
        <nav className="side-nav album-nav" aria-label="Albums">
          {albums.map((album) => (
            <button key={album.id} className={`nav-item ${activeView === "album" && activeAlbum?.id === album.id ? "active" : ""}`} onClick={() => showPhotos("album", album)}>
              <span className="album-dot" style={{ backgroundColor: album.color || "#e5aa88" }} />
              <span className="album-name">{album.name}</span>
              <span className="nav-count">{album.photo_count || ""}</span>
            </button>
          ))}
          {albums.length === 0 && <p className="empty-albums">Your albums will live here.</p>}
        </nav>

        <div className="sidebar-bottom">
          <div className="storage-card">
            <div className="storage-top"><span className="storage-icon"><Icon name="sparkle" size={16} /></span><span>Made for memories</span></div>
            <p>A little space for all the moments that matter.</p>
            <button onClick={() => user ? uploadRef.current?.click() : setAuthOpen(true)}>Add your first photos <Icon name="chevron" size={15} /></button>
          </div>
          {!user && (
            <button className="profile-button" onClick={() => { setAuthMode("register"); setAuthOpen(true); }}>
              <span className="avatar guest-avatar">G</span>
              <span className="profile-copy"><strong>Guest account</strong><small>Sign in to sync</small></span>
              <Icon name="chevron" size={17} />
            </button>
          )}
          {user && (
            <div className="sidebar-account-anchor" ref={sidebarAccountRef}>
              <button
                className="profile-button signed-in-profile"
                aria-haspopup="menu"
                aria-expanded={accountMenu === "sidebar"}
                onClick={() => setAccountMenu((current) => current === "sidebar" ? null : "sidebar")}
              >
                <span className="avatar">{(user.name || "U").slice(0, 1).toUpperCase()}</span>
                <span className="profile-copy"><strong>{user.name}</strong><small>Personal library</small></span>
                <Icon name="chevron" size={17} />
              </button>
              {accountMenu === "sidebar" && <AccountMenu user={user} placement="sidebar-account-menu" onSignOut={signOut} />}
            </div>
          )}
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Library</span><Icon name="chevron" size={14} /><strong>{pageTitle}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={18} />
              <input ref={searchInputRef} aria-label="Search photos" placeholder="Search your photos" value={search} onChange={(event) => setSearch(event.target.value)} />
              <kbd>⌘ K</kbd>
            </label>
            {user ? (
              <div className="header-account-anchor" ref={headerAccountRef}>
                <button
                  className="account-trigger"
                  title={`Account: ${user.name}`}
                  aria-haspopup="menu"
                  aria-expanded={accountMenu === "header"}
                  onClick={() => setAccountMenu((current) => current === "header" ? null : "header")}
                >
                  <span className="top-avatar">{(user.name || "U").slice(0, 1).toUpperCase()}</span>
                  <span className="account-trigger-name">{user.name.split(" ")[0]}</span>
                  <Icon name="chevron" size={15} />
                </button>
                {accountMenu === "header" && <AccountMenu user={user} placement="header-account-menu" onSignOut={signOut} />}
              </div>
            ) : (
              <button className="text-button" onClick={() => { setAuthMode("login"); setAuthOpen(true); }}>Sign in</button>
            )}
            <button className="primary-button top-upload" onClick={() => user ? uploadRef.current?.click() : setAuthOpen(true)}>
              <Icon name="upload" size={17} /><span>Add photos</span>
            </button>
          </div>
        </header>

        <section className="content-wrap">
          <div className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL SPACE</div>
              <h1>{user ? `A little look back, ${user.name.split(" ")[0]}.` : "Every little moment, kept."}</h1>
              <p className="welcome-subtitle">{user ? "All the moments you’ve collected, right where they belong." : "A calm, beautiful home for the photos you love most."}</p>
            </div>
            <div className="welcome-meta"><span className="live-dot" /> {user ? "Synced to your library" : "A quieter kind of gallery"}</div>
          </div>

          {!backendOnline && <div className="connection-note"><span className="live-dot offline-dot" /> Preview mode · Start the PHP API to save photos, favorites, and albums.</div>}

          <section className="memory-card">
            <div className="memory-copy">
              <div className="memory-kicker"><Icon name="sparkle" size={16} /> A MOMENT TO REMEMBER</div>
              <h2>Some days deserve<br />a second look.</h2>
              <p>Take a breath, scroll a little, and find your way back to somewhere lovely.</p>
              <button className="memory-link" onClick={() => setSelectedPhoto(photos[0] || DEMO_PHOTOS[0])}>Revisit a memory <Icon name="chevron" size={16} /></button>
            </div>
            <div className="memory-image-wrap">
              <img src={DEMO_PHOTOS[0].src} alt="Golden light over a mountain lake" className="memory-image" />
              <div className="memory-image-caption"><span className="caption-dot" /> Big Sur, California <span className="caption-separator">·</span> October 2025</div>
            </div>
            <div className="memory-orb" />
          </section>

          <div className="gallery-heading">
            <div>
              <h2>{pageTitle}</h2>
              <p>{activeView === "favorites" ? "The ones you want to keep close." : activeView === "album" ? "A collection, just the way you like it." : "A collection of moments, big and small."}</p>
            </div>
            <div className="gallery-controls">
              <span className="photo-total">{displayedPhotos.length} {displayedPhotos.length === 1 ? "photo" : "photos"}</span>
              <span className="control-divider" />
              <button className="view-toggle selected" aria-label="Grid view"><Icon name="grid" size={17} /></button>
              <button className="icon-button more-button" aria-label="More options" onClick={() => notify("Your photos are sorted by date.")}><Icon name="more" size={20} /></button>
            </div>
          </div>

          {displayedPhotos.length > 0 ? (
            <div className="photo-grid">
              {displayedPhotos.map((photo, index) => (
                <article className={`photo-card photo-card-${index % 6}`} key={photo.id}>
                  <button className="photo-open" onClick={() => setSelectedPhoto(photo)} aria-label={`Open ${photo.title}`}>
                    <img src={photo.src} alt={photo.title} loading={index > 3 ? "lazy" : "eager"} />
                    <span className="photo-overlay"><span>{photo.title}</span><small>{photo.date}</small></span>
                  </button>
                  <button className={`favorite-button ${photo.favorite ? "is-favorite" : ""}`} onClick={() => toggleFavorite(photo)} aria-label={photo.favorite ? "Remove from favorites" : "Add to favorites"}>
                    <Icon name="heart" size={17} />
                  </button>
                  {index === 0 && <span className="photo-tag">A FAVORITE MOMENT</span>}
                </article>
              ))}
              <button className="add-photo-card" onClick={() => user ? uploadRef.current?.click() : setAuthOpen(true)}>
                <span className="add-card-icon"><Icon name="plus" size={22} /></span>
                <strong>Add a new memory</strong>
                <span>Bring your favorite moments in</span>
              </button>
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state-icon"><Icon name={activeView === "favorites" ? "heart" : "album"} size={26} /></span>
              <h3>{activeView === "favorites" ? "No favorites just yet" : "This album is waiting for a story"}</h3>
              <p>Tap the heart on a photo, or add a few new memories to get started.</p>
              <button className="primary-button" onClick={() => user ? uploadRef.current?.click() : setAuthOpen(true)}><Icon name="upload" size={17} /> Add photos</button>
            </div>
          )}
          <footer className="page-footer"><span>Made for the moments that make you, you.</span><span>STILLFRAME · 2025</span></footer>
        </section>
      </main>

      <input ref={uploadRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={uploadPhotos} />

      {authOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setAuthOpen(false)}>
          <section className="dialog auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button className="dialog-close" aria-label="Close" onClick={() => setAuthOpen(false)}><Icon name="close" /></button>
            <span className="dialog-mark"><Icon name="camera" size={23} /></span>
            <div className="eyebrow dialog-eyebrow"><span className="eyebrow-line" /> YOUR PHOTOS, YOURS</div>
            <h2 id="auth-title">{authMode === "register" ? "Make room for memories." : "Welcome back."}</h2>
            <p className="dialog-description">{authMode === "register" ? "Create your private library and keep every favorite moment close." : "Sign in to pick up right where your memories left off."}</p>
            <form className="dialog-form" onSubmit={signIn}>
              {authMode === "register" && <label>Your name<input name="name" placeholder="Alex Morgan" autoComplete="name" required maxLength="80" /></label>}
              <label>Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required maxLength="190" /></label>
              <label>Password<input name="password" type="password" placeholder="At least 8 characters" autoComplete={authMode === "register" ? "new-password" : "current-password"} required minLength="8" /></label>
              <button className="primary-button dialog-submit" disabled={busy}>{busy ? "One moment…" : authMode === "register" ? "Create my library" : "Sign in"} <Icon name="chevron" size={17} /></button>
            </form>
            <p className="dialog-switch">{authMode === "register" ? "Already have a library?" : "New to Stillframe?"} <button onClick={() => setAuthMode(authMode === "register" ? "login" : "register")}>{authMode === "register" ? "Sign in" : "Create an account"}</button></p>
            <div className="privacy-note"><span className="privacy-lock">⌑</span> Your photos are private and only visible to you.</div>
          </section>
        </div>
      )}

      {albumOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setAlbumOpen(false)}>
          <section className="dialog album-dialog" role="dialog" aria-modal="true" aria-labelledby="album-title">
            <button className="dialog-close" aria-label="Close" onClick={() => setAlbumOpen(false)}><Icon name="close" /></button>
            <span className="dialog-mark album-mark"><Icon name="album" size={23} /></span>
            <div className="eyebrow dialog-eyebrow"><span className="eyebrow-line" /> A PLACE FOR THESE</div>
            <h2 id="album-title">Start a new album.</h2>
            <p className="dialog-description">Give a collection of moments a little place of its own.</p>
            <form className="dialog-form" onSubmit={createAlbum}>
              <label>Album name<input name="name" placeholder="Summer by the sea" required maxLength="80" /></label>
              <label>A little note <span className="optional-label">OPTIONAL</span><input name="description" placeholder="What makes these photos special?" maxLength="240" /></label>
              <button className="primary-button dialog-submit" disabled={busy}>{busy ? "Creating…" : "Create album"} <Icon name="chevron" size={17} /></button>
            </form>
            {!user && <p className="album-signin-note">You'll need an account to save your albums.</p>}
          </section>
        </div>
      )}

      {selectedPhoto && (
        <div className="lightbox" onMouseDown={(event) => event.target === event.currentTarget && setSelectedPhoto(null)}>
          <button className="lightbox-close" aria-label="Close photo" onClick={() => setSelectedPhoto(null)}><Icon name="close" size={23} /></button>
          <div className="lightbox-photo"><img src={selectedPhoto.src} alt={selectedPhoto.title} /></div>
          <div className="lightbox-details">
            <div><h2>{selectedPhoto.title}</h2><p>{selectedPhoto.date} <span>·</span> {selectedPhoto.category || "Your library"}</p></div>
            <button className={`favorite-button lightbox-favorite ${selectedPhoto.favorite ? "is-favorite" : ""}`} onClick={() => { toggleFavorite(selectedPhoto); setSelectedPhoto({ ...selectedPhoto, favorite: !selectedPhoto.favorite }); }} aria-label="Toggle favorite"><Icon name="heart" size={20} /></button>
          </div>
        </div>
      )}

      {busy && <div className="busy-indicator"><span /> Saving your memories…</div>}
      {toast && <div className="toast-message" role="status">{toast}</div>}
    </div>
  );
}

export default App;
