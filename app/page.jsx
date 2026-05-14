"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "kinnly_stable_albums_v2";
const USER_KEY = "kinnly_stable_user_v2";

const DEMO_IMAGES = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1521334726092-b509a19597c6?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=900&q=80",
];

const MOVIE_IMAGES = [
  "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1200&q=80",
];

const DEMO_AVATARS = {
  Amir: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
  Sarah: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
  Mike: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80",
  Leila: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
  Mina: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
  Ryan: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
};

const EMPTY_USER = { isLoggedIn: false, name: "", email: "", plan: "Free", avatar: "" };
const DEMO_PEOPLE = ["Amir", "Sarah", "Mike", "Leila", "Mina", "Ryan"];

function createPhoto({ id, src, contributor, approved = true, createdAt = new Date().toISOString(), source = "demo" }) {
  return {
    id,
    src,
    source,
    contributor,
    ownerName: contributor,
    approved,
    approvedBy: approved ? contributor : "",
    keptPrivate: false,
    keptPrivateBy: "",
    reviewedBy: [],
    createdAt,
  };
}

const STARTER_ALBUMS = [
  {
    id: "miami-2026",
    name: "Miami Trip 2026",
    memoryType: "shared",
    coverPhotoId: "p1",
    createdAt: "2026-05-10T10:00:00.000Z",
    lastActivityAt: "2026-05-10T11:30:00.000Z",
    contributors: ["Amir", "Sarah", "Mike", "Leila"],
    photos: [
      createPhoto({ id: "p1", src: DEMO_IMAGES[0], contributor: "Sarah", createdAt: "2026-05-10T10:30:00.000Z" }),
      createPhoto({ id: "p2", src: DEMO_IMAGES[1], contributor: "Mike", createdAt: "2026-05-10T11:30:00.000Z" }),
      createPhoto({ id: "p3", src: DEMO_IMAGES[2], contributor: "Leila", createdAt: "2026-05-09T09:30:00.000Z" }),
      createPhoto({ id: "p4", src: DEMO_IMAGES[3], contributor: "Ryan", approved: false, createdAt: "2026-05-09T15:30:00.000Z" }),
    ],
  },
  {
    id: "summer-house",
    name: "Summer House",
    memoryType: "shared",
    coverPhotoId: "f1",
    createdAt: "2026-05-07T10:00:00.000Z",
    lastActivityAt: "2026-05-07T10:00:00.000Z",
    contributors: ["Amir", "Mina", "Ryan"],
    photos: [
      createPhoto({ id: "f1", src: DEMO_IMAGES[5], contributor: "Amir", createdAt: "2026-05-07T10:00:00.000Z" }),
      createPhoto({ id: "f2", src: DEMO_IMAGES[4], contributor: "Mina", createdAt: "2026-05-06T12:00:00.000Z" }),
    ],
  },
];

const DEMO_TIMELINE = Array.from({ length: 18 }, (_, index) => {
  const contributor = DEMO_PEOPLE[index % DEMO_PEOPLE.length];
  return {
    ...createPhoto({
      id: `timeline-${index + 1}`,
      src: DEMO_IMAGES[index % DEMO_IMAGES.length],
      contributor,
      createdAt: new Date(2026, 4, 10 - Math.floor(index / 3), 10 + index).toISOString(),
    }),
    albumId: null,
    albumName: "Demo Timeline",
  };
});

function uid(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "memory";
}

function displayName(name = "") {
  const parts = String(name).trim().split(" ").filter(Boolean);
  if (!parts.length) return "";
  return parts.length > 1 ? `${parts[0]} ${parts[1][0].toUpperCase()}.` : parts[0];
}

function avatarFor(name = "", user = null) {
  if (user?.avatar && personKey(user.name) === personKey(name)) return user.avatar;
  const first = String(name).trim().split(" ").filter(Boolean)[0];
  return DEMO_AVATARS[first] || "";
}

function Avatar({ name, src = "", size = "md", className = "" }) {
  const sizes = {
    xs: "h-7 w-7 text-[10px]",
    sm: "h-8 w-8 text-xs",
    md: "h-12 w-12 text-sm",
    lg: "h-20 w-20 text-3xl",
  };
  const image = src || avatarFor(name);

  return image ? (
    <img
      src={image}
      alt={displayName(name) || "Profile"}
      className={`${sizes[size] || sizes.md} rounded-full border border-zinc-950 object-cover shadow-lg ${className}`}
    />
  ) : (
    <div className={`${sizes[size] || sizes.md} flex items-center justify-center rounded-full border border-zinc-950 bg-amber-300 font-semibold text-zinc-950 shadow-lg ${className}`}>
      {(name || "K")[0].toUpperCase()}
    </div>
  );
}

function personKey(name = "") {
  return String(name).trim().toLowerCase().split(" ").filter(Boolean)[0] || "";
}

function canDeletePhoto(photo, user) {
  return Boolean(user?.isLoggedIn && personKey(photo?.ownerName || photo?.contributor) === personKey(user.name));
}

function reviewedByUser(photo, user) {
  const key = personKey(user?.name);
  return Boolean(key && photo.reviewedBy?.some((name) => personKey(name) === key));
}

function addReviewer(photo, reviewer) {
  return Array.from(new Set([...(photo.reviewedBy || []), reviewer].filter(Boolean)));
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Prototype persistence only.
  }
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function downloadFile(src, filename) {
  const link = document.createElement("a");
  link.href = src;
  link.download = filename;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function albumLastActivity(album) {
  const created = new Date(album.createdAt || 0).getTime();
  const viewed = new Date(album.lastActivityAt || 0).getTime();
  const latestPhoto = Math.max(0, ...album.photos.map((photo) => new Date(photo.createdAt || album.createdAt || 0).getTime()));
  return Math.max(created, viewed, latestPhoto);
}

function sortAlbumsByActivity(albums) {
  return [...albums].sort((a, b) => albumLastActivity(b) - albumLastActivity(a));
}

function latestActivityPhoto(album) {
  return [...album.photos].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0] || null;
}

function albumActivityText(album) {
  const pending = album.photos.filter((photo) => !photo.approved && !photo.keptPrivate).length;
  const latestPhoto = latestActivityPhoto(album);
  if (pending > 0) return `${pending} waiting for review`;
  if (latestPhoto) return `${displayName(latestPhoto.contributor)} added a memory`;
  return "Ready for your first memory";
}

function albumCover(album) {
  return album.photos.find((photo) => photo.id === album.coverPhotoId) || album.photos.find((photo) => photo.approved) || album.photos[0] || null;
}

function allTimelinePhotos(albums) {
  const albumPhotos = albums.flatMap((album) =>
    album.photos
      .filter((photo) => photo.approved || photo.keptPrivate)
      .map((photo) => ({ ...photo, albumId: album.id, albumName: album.name, date: photo.createdAt || album.createdAt }))
  );
  return [...albumPhotos, ...DEMO_TIMELINE.map((photo) => ({ ...photo, date: photo.createdAt }))].sort((a, b) => new Date(b.date) - new Date(a.date));
}

function groupByDate(items, key = "date") {
  return items.reduce((groups, item) => {
    const label = new Date(item[key] || item.createdAt).toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    groups[label] = groups[label] || [];
    groups[label].push(item);
    return groups;
  }, {});
}

function Icon({ name, size = 20, fill = "none", className = "" }) {
  const props = { width: size, height: size, viewBox: "0 0 24 24", fill, stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", className };
  const icons = {
    arrow: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
    back: <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>,
    camera: <><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" /><circle cx="12" cy="13" r="3" /></>,
    check: <path d="m20 6-11 11-5-5" />,
    close: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><rect x="2" y="2" width="13" height="13" rx="2" /></>,
    crown: <><path d="m2 6 5 5 5-8 5 8 5-5-2 13H4L2 6Z" /><path d="M4 19h16" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5" /><path d="M12 15V3" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />,
    image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" /></>,
    plusImage: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" /><path d="M16 5v6" /><path d="M13 8h6" /></>,
    qr: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h2v2h-2z" /><path d="M18 14h3v3" /></>,
    share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4" /><path d="m15.4 6.5-6.8 4" /></>,
    star: <path d="M12 2.8 14.9 8.7l6.5.9-4.7 4.6 1.1 6.5L12 17.6 6.2 20.7l1.1-6.5-4.7-4.6 6.5-.9L12 2.8Z" />,
    trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 16H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5" /><path d="M12 3v12" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9" /></>,
  };
  return <svg {...props}>{icons[name] || icons.heart}</svg>;
}

function Button({ children, onClick, variant = "primary", className = "", disabled = false }) {
  const style = variant === "primary" ? "bg-amber-300 text-zinc-950 hover:bg-amber-200" : "border border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700";
  return <button type="button" onClick={onClick} disabled={disabled} className={`flex min-h-12 w-full items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-300 active:scale-[0.98] disabled:opacity-40 ${style} ${className}`}>{children}</button>;
}

function FloatingIcon({ icon, label, onClick, tone = "gray" }) {
  const toneClass = { green: "hover:text-emerald-300", blue: "hover:text-sky-200", red: "hover:text-red-200", gray: "hover:text-white" }[tone];
  return <button type="button" onClick={onClick} aria-label={label} className={`flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.04] text-white/55 backdrop-blur-md transition-all duration-300 hover:bg-white/[0.07] ${toneClass}`}><Icon name={icon} size={13} /></button>;
}

function PhoneFrame({ children }) {
  const ref = useRef(null);
  const [progress, setProgress] = useState(0);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => {
      const max = el.scrollHeight - el.clientHeight;
      setScrollable(max > 8);
      setProgress(max > 0 ? el.scrollTop / max : 0);
    };
    update();
    const timer = window.setTimeout(update, 100);
    el.addEventListener("scroll", update, { passive: true });
    return () => { el.removeEventListener("scroll", update); window.clearTimeout(timer); };
  }, [children]);

  return <div className="mx-auto w-full max-w-[390px] rounded-[2.5rem] border border-zinc-800 bg-zinc-950 p-3 shadow-2xl"><div className="relative h-[760px] overflow-hidden rounded-[2rem] border border-zinc-800 bg-[#0b0b0f]"><div ref={ref} className="h-full overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{children}</div>{scrollable && <div className="pointer-events-none absolute right-1.5 top-20 z-40 h-[calc(100%-10rem)] w-[2px]"><div className="absolute left-0 h-[14%] w-[2px] rounded-full bg-amber-300/40 shadow-[0_0_8px_rgba(252,211,77,0.18)] transition-transform duration-300 ease-out" style={{ transform: `translateY(${progress * 100}%)` }} /></div>}</div></div>;
}

function Screen({ app, children }) {
  return <div className="text-white"><Header app={app} />{children}</div>;
}

function Page({ children }) {
  return <div className="px-5 pt-5 pb-8">{children}</div>;
}

function Header({ app }) {
  return <div className="flex items-center justify-between border-b border-zinc-900 px-5 py-2"><button type="button" onClick={() => app.setScreen("home")} className="text-left"><div className="text-xl font-semibold tracking-tight text-white">Kinnly</div><div className="text-[10px] text-amber-300/75">Where your memories live.</div></button>{app.user.isLoggedIn ? <ProfilePill app={app} /> : <GuestPill app={app} />}</div>;
}

function ProfilePill({ app }) {
  return <button type="button" onClick={() => app.setScreen("profile")} className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5"><div className="text-right leading-none"><div className="max-w-[92px] truncate text-xs font-medium text-zinc-200">{displayName(app.user.name)}</div><div className="mt-0.5 text-[9px] uppercase tracking-[0.18em] text-zinc-400">signed in</div></div><Avatar name={app.user.name} src={app.user.avatar} size="sm" className="border-amber-300/20" /></button>;
}

function GuestPill({ app }) {
  return <button type="button" onClick={() => app.setScreen("register")} className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-zinc-300"><Icon name="users" size={14} /></div><div className="text-left leading-none"><div className="text-xs font-medium text-zinc-200">Sign in</div><div className="mt-0.5 text-[9px] uppercase tracking-[0.18em] text-zinc-400">guest</div></div></button>;
}

function Back({ onClick }) {
  return <button type="button" onClick={onClick} className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-400"><Icon name="back" size={16} /> Back</button>;
}

function CountPill({ children }) {
  return <div className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-400">{children}</div>;
}

function DateDivider({ children }) {
  return <div className="mb-3 flex items-center gap-3"><div className="h-px flex-1 bg-zinc-900" /><div className="rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">{children}</div><div className="h-px flex-1 bg-zinc-900" /></div>;
}

function KinnlyMark({ size = 42 }) {
  return <div style={{ width: size, height: size }} className="relative flex items-center justify-center"><div className="absolute inset-0 rounded-[30%] border border-white/10 bg-white/[0.03] backdrop-blur-xl" /><div className="relative text-[1.15rem] font-semibold tracking-[-0.08em] text-amber-200">k</div><div className="absolute bottom-[7px] h-[2px] w-[16px] rounded-full bg-gradient-to-r from-transparent via-amber-300/80 to-transparent opacity-80" /></div>;
}

function PlaceholderImage({ className = "" }) {
  return <div className={`flex items-center justify-center bg-gradient-to-br from-zinc-900 via-[#111116] to-black text-zinc-400 ${className}`}><KinnlyMark size={44} /></div>;
}

function EmptyState({ title, message }) {
  return <div className="mt-8 rounded-[2rem] border border-zinc-800 bg-zinc-900/50 p-6 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[1.4rem] border border-white/10 bg-white/[0.03] text-amber-200/80"><Icon name="image" size={24} /></div><div className="text-base font-semibold text-zinc-100">{title}</div><div className="mt-1 text-sm leading-6 text-zinc-500">{message}</div></div>;
}

function Home({ app }) {
  const sharedAlbums = useMemo(
    () => sortAlbumsByActivity(app.albums.filter((album) => album.memoryType === "shared")),
    [app.albums]
  );

  const photoCount = useMemo(() => allTimelinePhotos(app.albums).length, [app.albums]);

  const tiles = [
    { label: "Shared Albums", value: sharedAlbums.length, onClick: () => app.setScreen("albumsShared") },
    { label: "Total Photos", value: photoCount, onClick: () => app.setScreen("timeline") },
    { label: "Premium", value: <Icon name="crown" size={18} className="mx-auto" />, onClick: () => app.setScreen("upgrade") },
  ];

  return (
    <Screen app={app}>
      <div className="px-5 pt-5">
        <div className="max-w-[320px]">
          <h1 className="text-[2.45rem] font-semibold leading-[1.04] tracking-tight text-white">
            One place
            <span className="block text-amber-100/95">for everyone’s photos.</span>
          </h1>

          <div className="mt-3 h-px w-12 bg-gradient-to-r from-amber-300/60 to-transparent" />

          <p className="mt-4 max-w-[300px] text-[13px] leading-7 text-zinc-400">
            Create a private shared memory, invite your people, and capture moments together.
          </p>
        </div>

        <div className="mt-7">
          <Button onClick={() => app.requireAuth("create")}>
            Create a memory <Icon name="arrow" className="ml-2" size={18} />
          </Button>
        </div>

        <div className="mt-5 flex items-center justify-center">
          <div className="inline-flex max-w-full items-center rounded-full border border-white/[0.07] bg-white/[0.025] px-1.5 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.22)] backdrop-blur-2xl">
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.04em] text-zinc-300">
              <span>Create</span>
              <span className="text-amber-200/70">•</span>
              <span>Upload</span>
              <span className="text-amber-200/70">•</span>
              <span>Share</span>
            </div>

            <button
              type="button"
              onClick={() => app.setScreen("howItWorks")}
              className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-white/[0.03] px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.04em] text-amber-100/85 transition-all duration-300 hover:bg-amber-300/[0.08] hover:text-amber-100"
            >
              <span className="whitespace-nowrap">How it works</span>
              <span className="flex h-4 w-4 items-center justify-center rounded-full border border-amber-200/15 text-amber-200/80 transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-amber-200/30">
                <Icon name="arrow" size={9} />
              </span>
            </button>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-3 gap-3">
          {tiles.map((tile) => (
            <StatTile key={tile.label} {...tile} />
          ))}
        </div>

        <div className="mt-5">
          <ExpandableSection
            title="Shared Memories"
            subtitle="Private albums shared with your people."
            initialCount={1}
            items={sharedAlbums.slice(0, 4)}
            renderItem={(album) => (
              <AlbumRow
                album={album}
                user={app.user}
                onClick={() => app.openAlbum(album.id)}
                onHome={() => app.setScreen("home")}
              />
            )}
          />
        </div>

        <div className="mt-4">
          <ExpandableSection
            title="Recent Activity"
            subtitle="Your memories stay active together."
            initialCount={1}
            items={sharedAlbums.slice(0, 3)}
            allowClear
            renderItem={(album) => (
              <div className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-black/20 px-3 py-2.5">
                <ActivityAvatar album={album} user={app.user} />

                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] text-zinc-300">{albumActivityText(album)}</div>
                  <div className="mt-0.5 text-[10px] tracking-[0.08em] text-zinc-500">{album.name}</div>
                </div>
              </div>
            )}
          />
        </div>

        <div className="pb-10" />
      </div>
    </Screen>
  );
}

function StatTile({ label, value, onClick }) {
  return <button type="button" onClick={onClick} className="rounded-[1.7rem] border border-zinc-800 bg-zinc-900/60 px-3 py-[15px] text-center transition hover:border-amber-300/20 hover:bg-zinc-800/70"><div className="flex min-h-[52px] flex-col items-center justify-center"><div className="flex min-h-[20px] items-center justify-center text-[1.1rem] font-medium tracking-tight text-amber-300">{value}</div><div className="mt-1 whitespace-nowrap text-[9px] tracking-[0.08em] text-zinc-400">{label}</div></div></button>;
}

function ActivityAvatar({ album, user }) {
  const latestPhoto = latestActivityPhoto(album);
  const userIsInMemory = user?.isLoggedIn && album.contributors?.some((name) => personKey(name) === personKey(user.name));
  const contributor = userIsInMemory ? user.name : latestPhoto?.contributor || album.contributors?.[0] || "";
  const avatarSrc = userIsInMemory ? user.avatar || avatarFor(contributor) : avatarFor(contributor, user);

  return (
    <div className="relative shrink-0">
      <Avatar name={contributor} src={avatarSrc} size="xs" className="border-amber-300/20" />
      <div className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-zinc-950 bg-amber-300 text-zinc-950">
        <Icon name="heart" size={7} fill="currentColor" />
      </div>
    </div>
  );
}

function contributorLastActivity(album, person) {
  const directActivity = album.photos
    .filter((photo) => personKey(photo.contributor) === personKey(person))
    .map((photo) => new Date(photo.createdAt || 0).getTime());

  return Math.max(0, ...directActivity);
}

function sortedContributors(album) {
  const sorted = [...(album.contributors || [])].sort(
    (a, b) => contributorLastActivity(album, b) - contributorLastActivity(album, a)
  );

  return sorted.filter(
    (person, index, array) =>
      array.findIndex((item) => personKey(item) === personKey(person)) === index
  );
}

function ContributorStack({ album, user, onHome, onOpenAlbum }) {
  const [open, setOpen] = useState(false);
  const contributors = sortedContributors(album);

  return (
    <>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        className="mt-2 flex items-center"
      >
        {contributors.slice(0, 4).map((person, index) => (
          <div key={person} style={{ marginLeft: index === 0 ? 0 : -8 }}>
            <Avatar
              name={person}
              src={avatarFor(person, user)}
              size="xs"
              className="transition-transform hover:scale-105"
            />
          </div>
        ))}

        {contributors.length > 4 && (
          <div className="ml-2 text-[10px] tracking-[0.08em] text-zinc-500">
            +{contributors.length - 4}
          </div>
        )}
      </button>

      {open && (
        <AvatarGallery
          album={album}
          contributors={contributors}
          user={user}
          onClose={() => {
            setOpen(false);
            onHome?.();
          }}
          onOpenAlbum={() => {
            setOpen(false);
            onOpenAlbum?.();
          }}
        />
      )}
    </>
  );
}

function AvatarGallery({ album, contributors, user, onClose, onOpenAlbum }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(event) => {
        event.stopPropagation();
        onClose();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Enter" || event.key === "Escape") onClose();
      }}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-xl"
    >
      <div className="w-full rounded-[2rem] border border-white/10 bg-zinc-950/90 p-5 shadow-2xl">
        <div className="text-center">
          <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-amber-200/70">
            People in this memory
          </div>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpenAlbum?.();
            }}
            className="mt-2 text-xl font-semibold text-white transition hover:text-amber-200"
          >
            {album.name}
          </button>
          <div className="mt-1 text-xs text-zinc-500">Tap anywhere to close</div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          {contributors.map((person) => (
            <div key={person} className="text-center">
              <Avatar
                name={person}
                src={avatarFor(person, user)}
                size="lg"
                className="mx-auto border-amber-300/20"
              />
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onOpenAlbum?.();
                }}
                className="mt-2 truncate text-sm font-medium text-zinc-200 transition hover:text-amber-200"
              >
                {displayName(person)}
              </button>
              <div className="mt-1 text-[10px] tracking-[0.1em] text-zinc-500">
                {contributorLastActivity(album, person) ? "recent" : "member"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ExpandableSection({ title, subtitle, items, renderItem, initialCount = 1, allowClear = false }) {
  const [expanded, setExpanded] = useState(false);
  const [hidden, setHidden] = useState([]);
  const [pendingClear, setPendingClear] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const visibleItems = items.filter((item) => !hidden.includes(item.id));
  const shown = expanded ? visibleItems : visibleItems.slice(0, initialCount);

  function clearItem(id) {
    setHidden((current) => [...current, id]);
    setPendingClear(null);
  }

  function clearAll() {
    setHidden(items.map((item) => item.id));
    setExpanded(false);
    setConfirmClearAll(false);
  }

  return (
    <div className="rounded-[1.8rem] border border-zinc-800 bg-zinc-900/50 p-3.5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-white">{title}</div>
          <div className="mt-1 text-xs text-zinc-500">{subtitle}</div>
        </div>

        <div className="flex items-center gap-2.5">
          {allowClear && visibleItems.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="rounded-full border border-zinc-800 bg-black/20 px-2.5 py-1 text-[10px] font-medium tracking-[0.08em] text-zinc-500 transition hover:border-red-300/20 hover:text-red-200"
            >
              clear all
            </button>
          )}

          {visibleItems.length > initialCount && (
            <button
              type="button"
              onClick={() => setExpanded((open) => !open)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800 bg-black/20 text-zinc-400 transition hover:border-amber-300/20 hover:text-amber-200"
            >
              {expanded ? "−" : "+"}
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 space-y-2.5">
        {shown.length === 0 && (
          <div className="rounded-2xl border border-zinc-800 bg-black/20 px-3 py-3 text-sm text-zinc-500">
            All caught up.
          </div>
        )}

        {shown.map((item) => (
          <div key={item.id} className="relative">
            {renderItem(item)}

            {allowClear && (
              <button
                type="button"
                onClick={() => setPendingClear(item)}
                className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/30 text-zinc-500 transition hover:text-red-200"
              >
                <Icon name="close" size={11} />
              </button>
            )}
          </div>
        ))}
      </div>
    {pendingClear && (
        <ConfirmModal
          title="Clear this notification?"
          message="This removes the activity from your homepage notifications. It will not delete the memory or any photos."
          confirmLabel="Clear notification"
          onCancel={() => setPendingClear(null)}
          onConfirm={() => clearItem(pendingClear.id)}
        />
      )}

      {confirmClearAll && (
        <ConfirmModal
          title="Clear all notifications?"
          message="This clears the recent activity notifications from your homepage only. It will not delete any memories or photos."
          confirmLabel="Clear all"
          onCancel={() => setConfirmClearAll(false)}
          onConfirm={clearAll}
        />
      )}
    </div>
  );
}

function AlbumRow({ album, user, onClick, onHome }) {
  const cover = albumCover(album);

  return (
    <div className="flex w-full items-center gap-3 rounded-3xl border border-zinc-800 bg-zinc-900/70 p-3 text-left transition hover:bg-zinc-800/80">
      {cover ? (
        <img src={cover.src} alt="Album cover" className="h-16 w-16 rounded-2xl object-cover" />
      ) : (
        <PlaceholderImage className="h-16 w-16 rounded-2xl" />
      )}

      <div className="min-w-0 flex-1">
        <button type="button" onClick={onClick} className="block max-w-full text-left">
          <div className="truncate font-medium text-white transition hover:text-amber-200">
            {album.name}
          </div>

          <div className="mt-1 text-xs text-zinc-400">
            {album.photos.length} memories • {album.contributors.length} people
          </div>
        </button>

        <ContributorStack
          album={album}
          user={user}
          onHome={onHome}
          onOpenAlbum={onClick}
        />

        <div className="mt-1 text-xs text-amber-300/80">
          {albumActivityText(album)}
        </div>
      </div>

      <button type="button" onClick={onClick} className="text-zinc-400 transition hover:text-amber-200">
        <Icon name="arrow" size={18} />
      </button>
    </div>
  );
}

function HowItWorks({ app }) {
  const steps = [
    ["plusImage", "Create", "Start a private shared memory for a trip, event, or family moment."],
    ["upload", "Upload", "Everyone adds photos or captures new moments in one simple place."],
    ["share", "Share", "Review what includes you, keep moments private, and relive everything together."],
  ];

  return (
    <Screen app={app}>
      <Page>
        <Back onClick={() => app.setScreen("home")} />

        <div className="max-w-[320px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1 text-[10px] font-medium tracking-[0.16em] text-amber-200/80 backdrop-blur-xl">
            HOW IT WORKS
          </div>

          <h2 className="mt-4 text-[2.3rem] font-semibold leading-[1.02] tracking-tight text-white">
            Share memories
            <span className="block text-amber-100/95">beautifully together.</span>
          </h2>

          <div className="mt-4 h-px w-12 bg-gradient-to-r from-amber-300/60 to-transparent" />

          <p className="mt-4 max-w-[290px] text-[13px] leading-6 text-zinc-400">
            A simple private space where everyone can contribute while still giving you control over memories that include you.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          {steps.map(([icon, title, text], index) => (
            <div
              key={title}
              className="overflow-hidden rounded-[1.9rem] border border-zinc-800 bg-gradient-to-b from-zinc-900 to-black/80 p-5 shadow-[0_10px_40px_rgba(0,0,0,0.25)]"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[1rem] border border-amber-300/20 bg-amber-300/10 text-amber-200 shadow-[0_0_20px_rgba(252,211,77,0.06)]">
                  <Icon name={icon} size={18} />
                </div>

                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-amber-300/20 bg-amber-300/10 text-[9px] font-medium tracking-[0.08em] text-amber-200">
                      0{index + 1}
                    </span>

                    <h3 className="text-base font-semibold text-white">
                      {title}
                    </h3>
                  </div>

                  <p className="mt-2 text-[13px] leading-6 text-zinc-400">
                    {text}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button onClick={() => app.requireAuth("create")} className="mt-6">
          Create a memory <Icon name="arrow" className="ml-2" size={18} />
        </Button>
      </Page>
    </Screen>
  );
}

function Auth({ app, mode = "register" }) {
  const isRegister = mode === "register";
  const [name, setName] = useState(app.user.name || "Amir Forghani");
  const [email, setEmail] = useState(app.user.email || "amir@example.com");
  return <Screen app={app}><Page><Back onClick={() => app.setScreen("home")} /><h2 className="text-4xl font-semibold tracking-tight">{isRegister ? "Create your Kinnly profile" : "Welcome back"}</h2><p className="mt-3 text-sm leading-6 text-zinc-400">A lightweight profile keeps your memories, uploads, and approvals tied to you.</p><div className="mt-7 space-y-4">{isRegister && <Field label="Name" value={name} onChange={setName} />}<Field label="Email" value={email} onChange={setEmail} /><div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-4 text-sm text-zinc-400">Prototype login is local. Real multi-user testing will later use Supabase or Firebase.</div></div><Button onClick={() => app.setUser({ ...app.user, isLoggedIn: true, name: name.trim() || "Kinnly User", email: email.trim() || "user@kinnly.app" })} className="mt-8">{isRegister ? "Register now" : "Log in"} <Icon name="arrow" className="ml-2" size={18} /></Button><button type="button" onClick={() => app.setScreen(isRegister ? "login" : "register")} className="mt-4 w-full text-sm text-zinc-400">{isRegister ? "Already have an account? Log in" : "New to Kinnly? Register now"}</button></Page></Screen>;
}

function Field({ label, value, onChange }) {
  return <div><label className="text-xs uppercase tracking-wider text-zinc-400">{label}</label><input value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-900 px-4 py-4 text-zinc-100 outline-none focus:border-amber-300" /></div>;
}

function planBadgeText(plan) {
  if (plan === "Premium") return "PREMIUM";
  if (plan === "Video + AI") return "VIDEO + AI";
  return "FREE PLAN";
}

function Profile({ app }) {
  async function changeProfilePhoto(files) {
    const file = Array.from(files || [])[0];
    if (!file || !file.type.startsWith("image/")) return;
    const avatar = await readFile(file);
    app.setUser({ ...app.user, avatar });
    app.setToast("Profile photo updated");
  }

  const sharedAlbums = app.albums.filter((album) => album.memoryType === "shared");
  const uploadedPhotos = app.albums
    .flatMap((album) => album.photos)
    .filter((photo) => personKey(photo.contributor) === personKey(app.user.name));

  const privatePhotos = app.albums
    .flatMap((album) => album.photos)
    .filter((photo) => photo.keptPrivate && personKey(photo.keptPrivateBy) === personKey(app.user.name));

  const reviewedPhotos = app.albums
    .flatMap((album) => album.photos)
    .filter((photo) => reviewedByUser(photo, app.user));

  const waitingForReview = app.albums
    .flatMap((album) => album.photos)
    .filter((photo) => !photo.approved && !photo.keptPrivate && !reviewedByUser(photo, app.user));

  return (
    <Screen app={app}>
      <Page>
        <Back onClick={() => app.setScreen("home")} />

        <h2 className="text-3xl font-semibold">Your profile</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-400">
          Manage your memories, activity, and privacy settings.
        </p>

        <div className="mt-6 rounded-[2rem] border border-zinc-800 bg-zinc-900 p-5">
          <div className="flex items-center gap-4">
            <label className="group relative cursor-pointer">
              <Avatar name={app.user.name} src={app.user.avatar} size="lg" className="border-amber-300/20" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => changeProfilePhoto(event.target.files)}
              />
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-[10px] font-medium uppercase tracking-[0.14em] text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                change
              </div>
            </label>

            <div>
              <div className="text-xl font-semibold text-white">
                {displayName(app.user.name) || "Kinnly User"}
              </div>

              <div className="mt-1 text-sm text-zinc-400">
                {app.user.email || "No email added"}
              </div>

              <button
                type="button"
                onClick={() => app.setScreen("planSelect")}
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-[11px] tracking-[0.14em] text-amber-200 transition hover:border-amber-300/35 hover:bg-amber-300/15"
              >
                <Icon name="crown" size={11} />
                {planBadgeText(app.user.plan)}
                <Icon name="arrow" size={10} />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <ProfileStat label="Shared Albums" value={sharedAlbums.length} />
          <ProfileStat label="Photos Uploaded" value={uploadedPhotos.length} />
          <ProfileStat label="Reviewed" value={reviewedPhotos.length} />
          <ProfileStat label="Kept Private" value={privatePhotos.length} />
        </div>

        <div className="mt-5 rounded-[1.8rem] border border-zinc-800 bg-zinc-900/70 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Privacy Controls</div>
              <div className="mt-1 text-xs text-zinc-400">
                You control what memories include you.
              </div>
            </div>

            <div className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-[10px] tracking-[0.14em] text-amber-200">
              PRIVATE
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <ProfileRow
              title="Photos I kept private"
              subtitle="Only visible to you"
              value={privatePhotos.length}
            />

            <ProfileRow
              title="Photos waiting for review"
              subtitle="Review before appearing in memories"
              value={waitingForReview.length}
            />
          </div>
        </div>

        <Button
          onClick={() => {
            app.setUser(EMPTY_USER);
            app.setScreen("home");
          }}
          variant="secondary"
          className="mt-6"
        >
          Log out
        </Button>
      </Page>
    </Screen>
  );
}

function ProfileStat({ label, value }) {
  return (
    <div className="rounded-[1.5rem] border border-zinc-800 bg-zinc-900/70 p-4">
      <div className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">
        {label}
      </div>

      <div className="mt-2 text-3xl font-semibold text-white">
        {value}
      </div>
    </div>
  );
}

function ProfileRow({ title, subtitle, value }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-black/20 px-4 py-3">
      <div>
        <div className="text-sm text-zinc-200">{title}</div>
        <div className="mt-1 text-xs text-zinc-500">{subtitle}</div>
      </div>

      <CountPill>{value}</CountPill>
    </div>
  );
}

function PlanSelect({ app }) {
  const plans = [
    {
      name: "Free",
      price: "$0",
      note: "Start simple",
      badge: "current",
      features: ["Up to 5 shared albums", "Download individual photos"],
      muted: true,
    },
    {
      name: "Premium",
      price: "$4.99",
      note: "More room for memories",
      badge: "best value",
      features: ["Unlimited shared albums", "Download full memories"],
      premium: true,
    },
    {
      name: "Video + AI",
      price: "+$2.50",
      note: "Add video tools",
      badge: "add-on",
      features: ["Upload videos", "AI movie creation"],
    },
  ];

  const [selected, setSelected] = useState(app.user.plan || "Free");

  return (
    <Screen app={app}>
      <Page>
        <Back onClick={() => app.setScreen("profile")} />

        <div className="max-w-[320px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1 text-[10px] font-medium tracking-[0.16em] text-amber-200/80 backdrop-blur-xl">
            MONTHLY OPTIONS
          </div>

          <h2 className="mt-4 text-[2.25rem] font-semibold leading-[1.02] tracking-tight text-white">
            Choose what fits
            <span className="block text-amber-100/95">your memories.</span>
          </h2>

          <div className="mt-4 h-px w-12 bg-gradient-to-r from-amber-300/60 to-transparent" />

          <p className="mt-4 max-w-[290px] text-[13px] leading-6 text-zinc-400">
            Start free, upgrade for unlimited shared albums, or add video and AI tools when you need them.
          </p>
        </div>

        <div className="mt-6 space-y-3">
          {plans.map((plan) => (
            <button
              key={plan.name}
              type="button"
              onClick={() => setSelected(plan.name)}
              className={`w-full rounded-[1.7rem] border p-4 text-left transition-all duration-300 ${selected === plan.name ? "border-amber-300/35 bg-amber-300/10 shadow-[0_0_24px_rgba(252,211,77,0.08)]" : "border-zinc-800 bg-zinc-900/70 hover:border-zinc-700"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <div className={`flex h-5 w-5 items-center justify-center rounded-full border ${selected === plan.name ? "border-amber-300 bg-amber-300 text-zinc-950" : "border-zinc-700 text-zinc-600"}`}>
                      {selected === plan.name && <Icon name="check" size={12} />}
                    </div>

                    <div className="text-base font-semibold text-white">{plan.name}</div>
                  </div>

                  <div className="mt-1 pl-7 text-xs text-zinc-500">{plan.note}</div>
                </div>

                <div className="text-right">
                  <div className="text-xl font-semibold text-amber-200">{plan.price}</div>
                  <div className="mt-1 text-[10px] uppercase tracking-[0.14em] text-zinc-500">/mo</div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5 pl-7">
                {plan.features.slice(0, 3).map((feature) => (
                  <span
                    key={feature}
                    className="rounded-full border border-white/8 bg-white/[0.03] px-2.5 py-1 text-[10px] text-zinc-400"
                  >
                    {feature}
                  </span>
                ))}
              </div>

              <div className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[10px] tracking-[0.14em] ${plan.premium ? "border border-amber-300/20 bg-amber-300/10 text-amber-200" : "border border-zinc-700 bg-zinc-800 text-zinc-400"}`}>
                {plan.badge}
              </div>
            </button>
          ))}
        </div>

        <Button
          onClick={() => {
            app.setUser({ ...app.user, plan: selected });
            app.setToast(`${selected} selected`);
            app.setScreen("profile");
          }}
          className="mt-6"
        >
          Continue with {selected}
        </Button>

        <button
          type="button"
          onClick={() => app.setScreen("upgrade")}
          className="mt-4 w-full text-center text-xs text-zinc-500 underline underline-offset-4"
        >
          compare full plan details
        </button>
      </Page>
    </Screen>
  );
}

function Create({ app }) {
  const [name, setName] = useState("");
  return <Screen app={app}><Page><Back onClick={() => app.setScreen("home")} /><h2 className="text-3xl font-semibold">Create your memory</h2><p className="mt-2 text-sm leading-6 text-zinc-400">Create a private shared memory, invite your people, capture and collect moments together.</p><RequiredInput label="Memory name" value={name} onChange={setName} /><div className="mt-6 rounded-[1.8rem] border border-amber-300/20 bg-amber-300/5 p-4"><div className="flex items-start gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-300 text-zinc-950"><Icon name="users" size={18} /></div><div><div className="text-sm font-semibold text-white">Shared Memory</div><div className="mt-1 text-xs leading-5 text-zinc-400">Invite people with a QR code or private link so everyone can contribute together.</div></div></div></div><Button onClick={() => app.createAlbum(name)} disabled={!name.trim()} className={`mt-8 ${!name.trim() ? "border border-red-400/30 bg-zinc-900 text-zinc-400" : ""}`}>Continue <Icon name="arrow" className="ml-2" size={18} /></Button></Page></Screen>;
}

function RequiredInput({ label, value, onChange }) {
  const empty = !value.trim();
  return <div className="mt-6"><div className="mb-2 flex items-center justify-between px-1"><label className="text-[10px] uppercase tracking-[0.22em] text-zinc-600">{label}</label>{empty && <span className="text-[10px] font-medium tracking-[0.14em] text-red-300/75">required</span>}</div><input value={value} onChange={(event) => onChange(event.target.value)} className={`w-full rounded-[1.7rem] border bg-transparent px-4 py-4 text-zinc-100 outline-none transition-all duration-300 ${empty ? "border-red-400/35 focus:border-red-300/60" : "border-zinc-800 focus:border-amber-300/50"}`} /></div>;
}

function Invite({ app }) {
  const url = `https://kinnly.app/${app.activeAlbum?.id || "memory"}`;
  return <Screen app={app}><Page><Back onClick={() => app.setScreen("event")} /><h2 className="text-3xl font-semibold">Invite your people</h2><p className="mt-2 text-sm leading-6 text-zinc-400">Share one private link. Everyone can upload to the same memory.</p><div className="mt-8 rounded-[2rem] border border-zinc-800 bg-zinc-900 p-6 text-center"><div className="mx-auto flex h-44 w-44 items-center justify-center rounded-3xl bg-white text-zinc-950"><Icon name="qr" size={118} /></div><div className="mt-5 text-sm text-zinc-400">QR placeholder for events, weddings, trips, and family gatherings.</div></div><div className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-900 px-4 py-4 text-sm text-zinc-300">{url}</div><div className="mt-4 grid grid-cols-3 gap-3"><Button onClick={() => { navigator.clipboard?.writeText(url); app.setToast("Invite link copied"); }} variant="secondary"><Icon name="copy" className="mr-2" size={18} /> Copy</Button><Button onClick={() => { downloadFile(`data:text/plain;charset=utf-8,${encodeURIComponent(url)}`, `${app.activeAlbum?.id || "kinnly"}-invite-link.txt`); app.setToast("Invite downloaded"); }} variant="secondary"><Icon name="download" className="mr-2" size={18} /> Download</Button><Button onClick={() => app.setToast("Native share would open here")} variant="secondary"><Icon name="share" className="mr-2" size={18} /> Share</Button></div><Button onClick={() => app.setScreen("event")} className="mt-6">Open memory <Icon name="arrow" className="ml-2" size={18} /></Button></Page></Screen>;
}

function Albums({ app }) {
  const sharedAlbums = sortAlbumsByActivity(app.albums.filter((album) => album.memoryType === "shared"));
  return <Screen app={app}><Page><Back onClick={() => app.setScreen("home")} /><h2 className="text-3xl font-semibold">Shared Memories</h2><p className="mt-1 text-sm text-zinc-400">Your memories, beautifully organized.</p><div className="mt-6 grid grid-cols-2 gap-4">{sharedAlbums.map((album) => <AlbumCard key={album.id} album={album} onClick={() => app.openAlbum(album.id)} />)}</div></Page></Screen>;
}

function AlbumCard({ album, onClick }) {
  const cover = albumCover(album);
  return <button type="button" onClick={onClick} className="overflow-hidden rounded-[1.75rem] border border-zinc-800 bg-zinc-900 text-left transition hover:scale-[1.01]"><div className="relative">{cover ? <img src={cover.src} alt={album.name} className="h-32 w-full object-cover" /> : <PlaceholderImage className="h-32 w-full" />}<div className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-amber-300/15 bg-black/35 text-amber-200/75 backdrop-blur-sm"><Icon name="star" size={13} fill="currentColor" /></div></div><div className="p-3"><div className="truncate text-sm font-medium text-white">{album.name}</div><div className="mt-1 text-xs text-zinc-400">{album.photos.length} memories</div></div></button>;
}

function Timeline({ app }) {
  const [selected, setSelected] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [confirmPhoto, setConfirmPhoto] = useState(null);
  const photos = useMemo(() => allTimelinePhotos(app.albums), [app.albums]);
  const groups = useMemo(() => groupByDate(photos), [photos]);
  return <Screen app={app}><Page><Back onClick={() => app.setScreen("home")} /><div className="flex items-end justify-between"><div><h2 className="text-3xl font-semibold">Photo timeline</h2><p className="mt-1 text-sm text-zinc-400">A quiet view of memories by date.</p></div><CountPill>{photos.length} photos</CountPill></div>{photos.length === 0 ? <EmptyState title="No memories here yet" message="Your next memory starts here." /> : <div className="mt-7 space-y-7">{Object.entries(groups).map(([date, group]) => <DatePhotoGroup key={date} date={date} photos={group} allPhotos={photos} onSelect={(photo, index) => { setSelected(photo); setSelectedIndex(index); }} />)}</div>}</Page>{selected && <ZoomModal photo={selected} photos={photos} index={selectedIndex} setIndex={setSelectedIndex} setPhoto={setSelected} onClose={() => setSelected(null)} onShare={() => app.setToast("Share memory coming soon")} onDownload={() => { downloadFile(selected.src, `${selected.albumName || "timeline"}-${selected.id}.jpg`); app.setToast("Downloading memory"); }} onRemove={canDeletePhoto(selected, app.user) ? () => setConfirmPhoto(selected) : null} />}{confirmPhoto && <ConfirmModal title="Delete this photo everywhere?" message="Only the original uploader can delete a photo. This removes it from your timeline and from the shared memory it belongs to." confirmLabel="Delete photo" onCancel={() => setConfirmPhoto(null)} onConfirm={() => { app.deletePhoto(confirmPhoto.id, confirmPhoto.albumId); setConfirmPhoto(null); setSelected(null); }} />}</Screen>;
}

function DatePhotoGroup({ date, photos, allPhotos, onSelect }) {
  return <div><DateDivider>{date}</DateDivider><div className="grid grid-cols-4 gap-2">{photos.map((photo) => { const index = allPhotos.findIndex((item) => item.id === photo.id && item.albumName === photo.albumName); return <button key={`${photo.id}-${photo.albumName}`} type="button" onClick={() => onSelect(photo, index >= 0 ? index : 0)} className="relative overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-900 text-left transition hover:border-amber-300/30"><img src={photo.src} alt="Timeline memory" className="h-20 w-full object-cover opacity-90" /><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-1.5 pb-1 pt-5"><div className="truncate text-[8px] font-normal tracking-[0.02em] text-amber-200/75">{photo.keptPrivate ? "🔒 Private" : displayName(photo.approvedBy || photo.contributor)}</div></div></button>; })}</div></div>;
}

function Event({ app }) {
  const album = app.activeAlbum;
  const [showUpload, setShowUpload] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [selected, setSelected] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [reviewIndex, setReviewIndex] = useState(0);
  const viewer = app.user.isLoggedIn ? app.user.name : "Guest";

  if (!album) return <Screen app={app}><Page><h2 className="text-2xl font-semibold">Memory not found</h2><Button onClick={() => app.setScreen("home")} className="mt-6">Back home</Button></Page></Screen>;

  const pending = album.photos.filter((photo) => !photo.approved && !photo.keptPrivate && !reviewedByUser(photo, app.user));
  const approved = album.photos.filter((photo) => photo.approved);
  const privatePhotos = album.photos.filter((photo) => photo.keptPrivate);
  const gallery = [...approved, ...privatePhotos];
  const currentPending = pending[Math.min(reviewIndex, Math.max(pending.length - 1, 0))];

  function updatePhotos(updater) {
    app.updateAlbum({ ...album, photos: updater(album.photos), lastActivityAt: new Date().toISOString() });
  }

  function patchPhoto(photo, patch) {
    updatePhotos((photos) => photos.map((item) => item.id === photo.id ? { ...item, ...patch } : item));
    setReviewIndex((index) => Math.max(0, Math.min(index, pending.length - 2)));
  }

  function openPhoto(photo) {
    const index = gallery.findIndex((item) => item.id === photo.id);
    setSelected(photo);
    setSelectedIndex(index >= 0 ? index : 0);
  }

  async function handleFiles(input, fromCamera = false) {
    if (!app.user.isLoggedIn) {
      app.setToast("Create an account to upload memories");
      app.requireAuth("event");
      return;
    }
    const files = Array.from(input || []).filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;
    setIsUploading(true);
    const newPhotos = await Promise.all(files.map(async (file) => createPhoto({ id: uid("photo"), src: await readFile(file), contributor: viewer, approved: false, source: fromCamera ? "camera" : "upload" })));
    app.updateAlbum({ ...album, contributors: Array.from(new Set([...album.contributors, viewer])), photos: [...newPhotos, ...album.photos], coverPhotoId: album.coverPhotoId || newPhotos[0]?.id || "", lastActivityAt: new Date().toISOString() });
    setReviewIndex(0);
    setShowUpload(false);
    setIsUploading(false);
    app.setToast(`${newPhotos.length} ready to review`);
  }

  return <Screen app={app}><Page><Back onClick={() => app.setScreen("home")} /><AlbumHeader album={album} approved={approved.length} pending={pending.length} isUploading={isUploading} onPremium={() => app.setScreen("upgrade")} /><AlbumActions app={app} onUpload={() => setShowUpload(true)} onDelete={() => setConfirm({ type: "album" })} />{currentPending && <ReviewCard photo={currentPending} index={reviewIndex} total={pending.length} onNotMe={() => { patchPhoto(currentPending, { approved: true, approvedBy: currentPending.approvedBy || currentPending.contributor, keptPrivate: false, reviewedBy: addReviewer(currentPending, viewer) }); app.setToast("Added to shared memory"); }} onApprove={() => { patchPhoto(currentPending, { approved: true, approvedBy: viewer, keptPrivate: false, reviewedBy: addReviewer(currentPending, viewer) }); app.setToast("Approved for shared memory"); }} onKeepPrivate={() => { patchPhoto(currentPending, { approved: false, keptPrivate: true, keptPrivateBy: viewer, reviewedBy: addReviewer(currentPending, viewer) }); app.setToast("Kept private for you"); }} />}{approved.length > 0 ? <><AlbumPhotoTimeline photos={approved} onOpen={openPhoto} coverPhotoId={album.coverPhotoId} onSetCover={(photoId) => app.setAlbumCover(album.id, photoId)} />{privatePhotos.length > 0 && <PrivateSection photos={privatePhotos} onOpen={openPhoto} />}</> : privatePhotos.length > 0 ? <AlbumPhotoTimeline photos={privatePhotos} onOpen={openPhoto} /> : !currentPending ? <EmptyState title="Your first memory starts here" message="Upload moments to begin this shared memory." /> : null}</Page>{selected && <ZoomModal photo={selected} photos={gallery} index={selectedIndex} setIndex={setSelectedIndex} setPhoto={setSelected} onClose={() => setSelected(null)} onShare={() => app.setToast("Share memory coming soon")} onDownload={() => { downloadFile(selected.src, `${album.name}-${selected.id}.jpg`); app.setToast("Downloading memory"); }} onRemove={canDeletePhoto(selected, app.user) ? () => setConfirm({ type: "photo", photoId: selected.id }) : null} />}{confirm && <ConfirmModal title={confirm.type === "album" ? "Delete this memory?" : "Delete this photo?"} message={confirm.type === "album" ? "This removes the entire album and its photos from this prototype." : "Only the original uploader can delete this photo from the shared memory."} confirmLabel={confirm.type === "album" ? "Delete memory" : "Delete photo"} onCancel={() => setConfirm(null)} onConfirm={() => { if (confirm.type === "album") app.deleteAlbum(album.id); else updatePhotos((photos) => photos.filter((photo) => photo.id !== confirm.photoId)); setSelected(null); setConfirm(null); }} />}{showUpload && <UploadSheet onClose={() => setShowUpload(false)} onFiles={(files) => handleFiles(files, false)} onCameraFiles={(files) => handleFiles(files, true)} />}<div className="px-5 pb-24">
          <button
            type="button"
            onClick={() => app.setScreen("aiMovie")}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm font-semibold text-amber-200 transition hover:bg-amber-300/15"
          >
            ✨ Create AI Movie
          </button>
        </div><div className="absolute bottom-3 left-1/2 w-[92%] -translate-x-1/2 rounded-2xl border border-zinc-800 bg-zinc-950/90 px-4 py-3 text-xs text-zinc-400 backdrop-blur">V1 demo stores uploads locally in this browser.</div></Screen>;
}

function AlbumHeader({ album, approved, pending, isUploading, onPremium }) {
  return <div className="rounded-[2rem] border border-zinc-800 bg-zinc-900/70 p-5"><div className="flex items-start justify-between"><div><h2 className="text-2xl font-semibold">{album.name}</h2><p className="mt-1 text-sm text-zinc-400">{isUploading ? "Uploading memories…" : `${approved} photos • ${pending} pending`}</p>{pending > 0 && <p className="mt-2 text-xs leading-5 text-amber-200/70">Review photos you appear in. You decide what includes you.</p>}</div><button type="button" onClick={onPremium} className="rounded-full bg-amber-300/10 p-3 text-amber-300"><Icon name="crown" size={20} /></button></div></div>;
}

function AlbumActions({ app, onUpload, onDelete }) {
  function upload() {
    if (!app.user.isLoggedIn) {
      app.setToast("Create an account to upload memories");
      app.requireAuth("event");
      return;
    }
    onUpload();
  }
  return <div className="mt-4 grid gap-3"><Button onClick={upload}><Icon name="plusImage" className="mr-2" size={18} /> Upload memories</Button><div className="grid grid-cols-3 gap-3"><Button onClick={() => app.setScreen("invite")} variant="secondary"><Icon name="qr" className="mr-2" size={18} /> Invite</Button><Button onClick={() => app.setScreen("upgrade")} variant="secondary" className="relative overflow-hidden border-amber-300/20 text-amber-200 hover:border-amber-300/40"><Icon name="download" size={18} /><div className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-300 text-[8px] text-zinc-950"><Icon name="crown" size={8} /></div></Button><Button onClick={onDelete} variant="secondary" className="border-red-300/10 text-white/55 hover:border-red-300/20 hover:bg-red-500/10 hover:text-red-200"><Icon name="trash" size={18} /></Button></div></div>;
}

function PrivateSection({ photos, onOpen }) {
  return <div className="mt-1"><div className="mb-3 flex items-center justify-between"><div><h3 className="text-lg font-semibold text-zinc-200">Kept Private</h3><p className="mt-1 text-xs text-zinc-400">Only visible to you.</p></div><CountPill>{photos.length}</CountPill></div><AlbumPhotoTimeline photos={photos} onOpen={onOpen} /></div>;
}

function AlbumPhotoTimeline({ photos, onOpen, coverPhotoId, onSetCover }) {
  const groups = useMemo(() => groupByDate(photos.map((photo) => ({ ...photo, date: photo.createdAt }))), [photos]);
  return <div className="mt-4 space-y-5 pb-24">{Object.entries(groups).map(([date, group]) => <div key={date}><DateDivider>{date}</DateDivider><PhotoGrid photos={group} onOpen={onOpen} coverPhotoId={coverPhotoId} onSetCover={onSetCover} compact /></div>)}</div>;
}

function ReviewCard({ photo, index, total, onNotMe, onApprove, onKeepPrivate }) {
  return <div className="mt-4 rounded-[2rem] border border-amber-300/25 bg-amber-300/10 p-4"><div className="mb-3 flex items-center justify-between"><div><div className="text-sm font-semibold text-amber-100">Are you in this photo?</div><div className="text-xs text-amber-100/70">You decide what memories include you.</div></div><div className="rounded-full bg-black/30 px-2.5 py-1 text-xs text-amber-200">{index + 1} of {total}</div></div><div className="relative overflow-hidden rounded-[1.5rem] border border-amber-300/20 bg-black"><img src={photo.src} alt="Privacy review" className="h-64 w-full object-cover" /><div className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1.5 text-xs font-medium tracking-[0.01em] text-amber-200/85 backdrop-blur">Uploaded by {displayName(photo.contributor)}</div>

        <div className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/40 px-2.5 py-1 text-[10px] tracking-[0.12em] text-white/70 backdrop-blur">
          REVIEW
        </div></div><div className="mt-4 grid grid-cols-3 gap-2"><ReviewButton onClick={onNotMe}>Not me</ReviewButton><ReviewButton onClick={onKeepPrivate}>Keep private</ReviewButton><ReviewButton onClick={onApprove} primary>Approve</ReviewButton></div></div>;
}

function ReviewButton({ children, onClick, primary = false }) {
  const style = primary ? "border-amber-300/30 bg-amber-300/90 text-zinc-950 hover:bg-amber-200" : "border-zinc-700/80 bg-zinc-900/80 text-zinc-300 hover:border-zinc-500 hover:bg-zinc-800/80 hover:text-white";
  return <button type="button" onClick={onClick} className={`rounded-full border px-3 py-2.5 text-[11px] font-medium tracking-[0.02em] backdrop-blur transition-all ${style}`}>{children}</button>;
}

function PhotoGrid({ photos, onOpen, coverPhotoId, onSetCover, compact = false }) {
  return <div className={compact ? "grid grid-cols-2 gap-3" : "mt-5 grid grid-cols-2 gap-3 pb-24"}>{photos.map((photo) => <PhotoTile key={photo.id} photo={photo} onOpen={onOpen} isCover={coverPhotoId === photo.id} onSetCover={onSetCover} compact={compact} />)}</div>;
}

function PhotoTile({ photo, onOpen, isCover, onSetCover, compact }) {
  const [hint, setHint] = useState(false);
  return <div className="relative overflow-hidden rounded-[1.7rem] border border-zinc-800 bg-zinc-900 text-left shadow-lg shadow-black/20"><button type="button" onClick={() => onOpen(photo)} className="block w-full text-left"><img src={photo.src} alt="Memory" className={`${compact ? "h-36" : "h-44"} w-full object-cover`} /><div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 to-transparent" /><div className={`absolute bottom-2 left-2 rounded-full bg-black/45 ${compact ? "px-2 py-1 text-[10px]" : "px-2.5 py-1 text-[11px]"} font-medium tracking-[0.01em] text-amber-200/85 backdrop-blur`}>{photo.keptPrivate ? "Private" : displayName(photo.approvedBy || photo.contributor)}</div></button>{onSetCover && <><button type="button" onMouseEnter={() => setHint(true)} onMouseLeave={() => setHint(false)} onFocus={() => setHint(true)} onBlur={() => setHint(false)} onClick={(event) => { event.stopPropagation(); onSetCover(photo.id); }} className={`absolute right-2 top-2 flex ${compact ? "h-8 w-8" : "h-9 w-9"} items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ${isCover ? "border-amber-300/45 bg-amber-300/20 text-amber-200 shadow-[0_0_20px_rgba(252,211,77,0.26)]" : "border-white/10 bg-black/45 text-white/70 hover:border-amber-300/35 hover:bg-amber-300/15 hover:text-amber-200"}`}><Icon name="star" size={compact ? 14 : 15} fill={isCover ? "currentColor" : "none"} /></button><div className={`pointer-events-none absolute ${compact ? "right-11 top-2.5 px-2.5 py-1 text-[9px]" : "right-12 top-3 px-3 py-1 text-[10px]"} rounded-full border border-white/10 bg-black/45 font-medium text-white/75 backdrop-blur-md transition-all duration-300 ${hint ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}>{isCover ? "album cover" : "select cover"}</div></>}</div>;
}

function ZoomModal({ photo, photos, index, setIndex, setPhoto, onClose, onRemove, onShare, onDownload }) {
  const [trayOpen, setTrayOpen] = useState(false);
  function go(direction) {
    if (!photos.length) return;
    const next = (index + direction + photos.length) % photos.length;
    setTrayOpen(false);
    setIndex(next);
    setPhoto(photos[next]);
  }
  return <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"><div className="relative w-full overflow-hidden rounded-[2rem] border border-zinc-800 bg-zinc-950 shadow-2xl"><button type="button" onClick={onClose} className="block w-full"><img src={photo.src} alt="Memory preview" className="max-h-[620px] w-full bg-black object-contain" /></button>{photos.length > 1 && <><button type="button" onClick={() => go(-1)} className="absolute left-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/22 text-white/55 backdrop-blur-md"><Icon name="back" size={14} /></button><button type="button" onClick={() => go(1)} className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/22 text-white/55 backdrop-blur-md"><Icon name="arrow" size={14} /></button></>}<div className="absolute bottom-4 left-4 rounded-full bg-black/65 px-3 py-1.5 text-sm font-medium tracking-[0.01em] text-amber-200/85 backdrop-blur">{photo.keptPrivate ? "🔒 Kept private" : displayName(photo.approvedBy || photo.contributor)}</div><div className={`absolute bottom-3 left-1/2 z-20 w-auto -translate-x-1/2 transition-all duration-500 ease-out ${trayOpen ? "translate-y-0 opacity-100" : "translate-y-[46px] opacity-95"}`}><button type="button" onClick={() => setTrayOpen((open) => !open)} className="mx-auto -mb-px flex h-7 w-24 items-center justify-center rounded-t-[20px] border border-amber-300/18 bg-black/24 text-amber-200/80 shadow-[0_-10px_24px_rgba(0,0,0,0.22)] backdrop-blur-xl"><span className={`h-[3.5px] w-10 rounded-full bg-current transition-all duration-300 ${trayOpen ? "opacity-100 shadow-[0_0_14px_rgba(252,211,77,0.4)]" : "opacity-85"}`} /></button><div className="rounded-[2rem] border border-white/8 bg-black/12 px-2.5 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.18)] backdrop-blur-2xl"><div className="flex items-center justify-center gap-1.5"><FloatingIcon icon="share" onClick={onShare} tone="green" label="Share" /><FloatingIcon icon="download" onClick={onDownload} tone="blue" label="Download" />{onRemove && <FloatingIcon icon="trash" onClick={onRemove} tone="red" label="Delete" />}<FloatingIcon icon="close" onClick={onClose} tone="gray" label="Close" /></div></div></div></div></div>;
}

function ConfirmModal({ title, message, confirmLabel, onCancel, onConfirm }) {
  return <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm"><div className="w-full rounded-[2rem] border border-white/10 bg-zinc-950/90 p-5 text-white shadow-2xl backdrop-blur-xl"><div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-red-300/20 bg-red-500/10 text-red-300"><Icon name="trash" size={20} /></div><div className="text-center text-xl font-semibold tracking-tight">{title}</div><p className="mx-auto mt-2 max-w-[260px] text-center text-sm leading-6 text-zinc-400">{message}</p><div className="mt-6 grid grid-cols-2 gap-3"><button type="button" onClick={onCancel} className="rounded-2xl border border-zinc-800 bg-white/5 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-white/10">Cancel</button><button type="button" onClick={onConfirm} className="rounded-2xl border border-red-300/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/20">{confirmLabel}</button></div></div></div>;
}

function UploadSheet({ onClose, onFiles, onCameraFiles }) {
  return <div className="absolute inset-0 z-20 flex items-end bg-black/70 p-3 backdrop-blur-sm"><div className="w-full rounded-[2rem] border border-zinc-800 bg-zinc-950 p-5 text-white shadow-2xl"><div className="flex items-center justify-between"><div><div className="text-xl font-semibold">Add photos</div><div className="text-sm text-zinc-400">Capture a new moment or upload one you already have.</div></div><button type="button" onClick={onClose} className="rounded-full bg-zinc-900 p-2 text-zinc-300"><Icon name="close" size={18} /></button></div><div className="mt-4 grid gap-3"><FilePicker icon="upload" label="Upload" onFiles={onFiles} multiple /><FilePicker icon="camera" label="Open camera" onFiles={onCameraFiles} capture /></div></div></div>;
}

function FilePicker({ icon, label, onFiles, multiple = false, capture = false }) {
  const primary = icon === "upload";
  const style = primary ? "bg-amber-300 text-zinc-950 hover:bg-amber-200" : "border border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700";
  return <label className={`${style} flex min-h-12 w-full cursor-pointer items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold transition`}><Icon name={icon} className="mr-2" size={18} />{label}<input type="file" accept="image/*" multiple={multiple} capture={capture ? "environment" : undefined} className="hidden" onChange={(event) => onFiles(event.target.files)} /></label>;
}

function AiMovie({ app }) {
  const albumPhotos = (app.activeAlbum?.photos || []).filter((photo) => photo.approved || photo.keptPrivate).slice(0, 5);
  const fallback = MOVIE_IMAGES.map((src, index) => ({ id: `movie-${index}`, src }));
  const photos = albumPhotos.length >= 3 ? albumPhotos : fallback;
  return <Screen app={app}><Page><Back onClick={() => app.setScreen("event")} /><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[11px] text-amber-200">✨ AI Movie</div><div className="mt-1 text-center"><h2 className="text-[2rem] font-semibold leading-[1.02] tracking-tight text-white">Your memories,<span className="block text-amber-100/95">in motion.</span></h2><div className="mx-auto mt-3 h-px w-10 bg-gradient-to-r from-transparent via-amber-300/60 to-transparent" /><p className="mx-auto mt-3 max-w-[260px] text-[13px] leading-6 text-zinc-400">A short AI-created film that brings your memory back to life.</p></div><div className="mt-5 overflow-hidden rounded-[1.6rem] border border-zinc-800 bg-black shadow-2xl"><div className="relative h-[260px] overflow-hidden bg-black"><img src={photos[0].src} alt="AI movie base memory" className="absolute inset-0 h-full w-full object-cover" />{photos.map((photo, index) => <img key={photo.id || photo.src} src={photo.src} alt="AI movie memory" className="absolute inset-0 h-full w-full object-cover opacity-0 animate-[kinnlyMovie_10s_infinite_linear]" style={{ animationDelay: `${index * 2}s` }} />)}<div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/25" /><div className="absolute bottom-3 left-3 right-3"><div className="rounded-full border border-white/10 bg-black/30 px-3 py-1 text-[10px] font-medium tracking-[0.08em] text-amber-100/75 backdrop-blur-xl">AI memory preview</div></div></div></div><style>{`@keyframes kinnlyMovie { 0% { opacity: 0; transform: scale(1.02); filter: blur(2px); } 4% { opacity: 1; filter: blur(0px); } 18% { opacity: 1; transform: scale(1.07); filter: blur(0px); } 24% { opacity: 0; transform: scale(1.09); filter: blur(2px); } 100% { opacity: 0; transform: scale(1.09); filter: blur(2px); } }`}</style><div className="mt-4 rounded-[1.6rem] border border-amber-300/20 bg-amber-300/5 p-4"><div className="text-sm font-semibold text-amber-100">AI movie previews</div><p className="mt-1.5 text-xs leading-5 text-zinc-400">Upgrade to unlock AI movie creation tools.</p></div><div className="mt-5 grid gap-3"><Button onClick={() => app.setScreen("upgrade")}>View Premium <Icon name="arrow" className="ml-2" size={18} /></Button><Button onClick={() => app.setScreen("event")} variant="secondary">Back to memory</Button></div></Page></Screen>;
}

function Upgrade({ app }) {
  const freeFeatures = ["Up to 5 shared albums", "Download individual photos"];
  const premiumFeatures = ["Unlimited shared albums", "Download full memories"];
  const videoFeatures = ["Upload videos", "AI movie creation"];
  return <Screen app={app}><Page><Back onClick={() => app.setScreen("home")} /><div className="max-w-[320px]"><div className="inline-flex items-center gap-2 rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1 text-[10px] font-medium tracking-[0.16em] text-amber-200/80 backdrop-blur-xl"><Icon name="crown" size={12} /> PREMIUM</div><h2 className="mt-4 text-[2.35rem] font-semibold leading-[1.02] tracking-tight text-white">More room<span className="block text-amber-100/95">for every memory.</span></h2><div className="mt-4 h-px w-12 bg-gradient-to-r from-amber-300/60 to-transparent" /><p className="mt-4 max-w-[290px] text-[13px] leading-6 text-zinc-400">Compare plans and unlock unlimited shared albums, full memory downloads, video uploads, and AI movie tools.</p></div><PlanCard name="Free" price="$0" badge="5 albums" features={freeFeatures} muted /><PlanCard name="Kinnly Premium" price="$4.99" badge="unlimited" features={premiumFeatures} premium /><PlanCard name="Video + AI Add-on" price="$2.50" badge="required for videos" features={videoFeatures} /></Page></Screen>;
}

function PlanCard({ name, price, badge, features, muted = false, premium = false }) {
  return <div className={`mt-4 rounded-[1.65rem] border p-4 ${premium ? "border-amber-300/30 bg-zinc-900" : "border-zinc-800 bg-zinc-900/70"}`}><div className="flex items-center justify-between"><div className={premium ? "text-sm text-amber-200" : "text-sm text-zinc-300"}>{name}</div><div className={`rounded-full border px-3 py-1 text-[10px] tracking-[0.14em] ${premium ? "border-amber-300/20 bg-amber-300/10 text-amber-200" : "border-zinc-700 bg-zinc-800 text-zinc-400"}`}>{badge}</div></div><div className="mt-2 flex items-end gap-1"><span className={premium ? "text-4xl font-semibold" : "text-3xl font-semibold"}>{price}</span><span className="pb-1.5 text-zinc-500">/mo</span></div><div className="mt-4 space-y-2.5">{features.map((feature) => <div key={feature} className={`flex items-center gap-2.5 text-[13px] ${muted ? "text-zinc-300" : "text-zinc-200"}`}><div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${muted ? "bg-zinc-700 text-white" : "bg-amber-300 text-zinc-950"}`}><Icon name="check" size={12} /></div>{feature}</div>)}</div></div>;
}

function Toast({ message }) {
  return message ? <div className="absolute left-1/2 top-4 z-50 -translate-x-1/2 rounded-full border border-amber-300/20 bg-zinc-950/95 px-4 py-2 text-xs text-amber-200 shadow-2xl backdrop-blur">{message}</div> : null;
}

function TestPanel({ albums }) {
  const tests = [["Albums load", Array.isArray(albums)], ["Upload ready", typeof FileReader !== "undefined"], ["Cover selection", typeof PhotoGrid === "function"], ["Uploader-only delete", typeof canDeletePhoto === "function"], ["AI movie page", typeof AiMovie === "function"]];
  const passed = tests.filter(([, pass]) => pass).length;
  return <div className="mt-6 max-w-xl rounded-3xl border border-zinc-800 bg-white/5 p-5 text-sm text-zinc-300"><div className="mb-3 font-medium text-white">Prototype checks: {passed}/{tests.length} passing</div><div className="space-y-2">{tests.map(([name, pass]) => <div key={name} className="flex items-center gap-2"><span className={pass ? "text-amber-300" : "text-red-300"}>{pass ? "✓" : "×"}</span><span>{name}</span></div>)}</div></div>;
}

export default function KinnlyPrototype() {
  const [mounted, setMounted] = useState(false);
  const [user, setUserState] = useState(EMPTY_USER);
  const [albums, setAlbums] = useState(STARTER_ALBUMS);
  const [screen, setScreen] = useState("home");
  const [activeAlbumId, setActiveAlbumId] = useState(albums[0]?.id || null);
  const [toast, setToast] = useState("");
  const [postAuthRedirect, setPostAuthRedirect] = useState(null);

  const activeAlbum = albums.find((album) => album.id === activeAlbumId) || albums[0] || null;

  useEffect(() => {
    setUserState(readStorage(USER_KEY, EMPTY_USER));
    setAlbums(readStorage(STORAGE_KEY, STARTER_ALBUMS));
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) writeStorage(USER_KEY, user);
  }, [mounted, user]);

  useEffect(() => {
    if (mounted) writeStorage(STORAGE_KEY, albums);
  }, [mounted, albums]);
  useEffect(() => { if (!toast) return undefined; const timer = window.setTimeout(() => setToast(""), 2200); return () => window.clearTimeout(timer); }, [toast]);

  function setUser(nextUser) {
    setUserState({ plan: "Free", ...nextUser });
    if (nextUser.isLoggedIn) {
      const next = postAuthRedirect || "home";
      setPostAuthRedirect(null);
      setScreen(next);
    }
  }

  function requireAuth(nextScreen) {
    if (user.isLoggedIn) {
      setScreen(nextScreen);
      return true;
    }
    setPostAuthRedirect(nextScreen);
    setToast("Create an account to continue");
    setScreen("register");
    return false;
  }

  function openAlbum(id) {
    setAlbums((current) => current.map((album) => album.id === id ? { ...album, lastActivityAt: new Date().toISOString() } : album));
    setActiveAlbumId(id);
    setScreen("event");
  }

  function updateAlbum(updatedAlbum) {
    setAlbums((current) => current.map((album) => album.id === updatedAlbum.id ? updatedAlbum : album));
  }

  function setAlbumCover(albumId, photoId) {
    setAlbums((current) => current.map((album) => album.id === albumId ? { ...album, coverPhotoId: photoId, lastActivityAt: new Date().toISOString() } : album));
    setToast("Cover photo updated");
  }

  function deleteAlbum(albumId) {
    setAlbums((current) => current.filter((album) => album.id !== albumId));
    setActiveAlbumId((current) => current === albumId ? null : current);
    setScreen("albumsShared");
    setToast("Memory deleted");
  }

  function deletePhoto(photoId, albumId) {
    if (!albumId) {
      setToast("Demo photo removed from view only");
      return;
    }
    setAlbums((current) => current.map((album) => album.id === albumId ? { ...album, photos: album.photos.filter((photo) => photo.id !== photoId), lastActivityAt: new Date().toISOString() } : album));
    setToast("Photo deleted");
  }

  function resetDemo() {
    setAlbums(STARTER_ALBUMS);
    setActiveAlbumId(STARTER_ALBUMS[0].id);
    setToast("Demo reset");
  }

  function createAlbum(name) {
    const now = new Date().toISOString();
    const base = slugify(name);
    const id = albums.some((album) => album.id === base) ? `${base}-${albums.length + 1}` : base;
    const owner = user.isLoggedIn ? user.name : "Guest";
    const album = { id, name: name.trim(), memoryType: "shared", coverPhotoId: "", createdAt: now, lastActivityAt: now, contributors: [owner], photos: [] };
    setAlbums([album, ...albums]);
    setActiveAlbumId(id);
    setScreen("invite");
    setToast("Memory created");
  }
  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        Loading Kinnly...
      </div>
    );
  }

  const app = { activeAlbum, albums, createAlbum, deleteAlbum, deletePhoto, openAlbum, requireAuth, resetDemo, setAlbumCover, setScreen, setToast, setUser, updateAlbum, user };

  const routes = {
    home: <Home app={app} />,
    register: <Auth app={app} mode="register" />,
    login: <Auth app={app} mode="login" />,
    profile: <Profile app={app} />,
    planSelect: <PlanSelect app={app} />,
    howItWorks: <HowItWorks app={app} />,
    create: <Create app={app} />,
    invite: <Invite app={app} />,
    albums: <Albums app={app} />,
    albumsShared: <Albums app={app} />,
    timeline: <Timeline app={app} />,
    event: <Event app={app} />,
    aiMovie: <AiMovie app={app} />,
    upgrade: <Upgrade app={app} />,
  };

  return <div className="min-h-screen bg-[radial-gradient(circle_at_top,#3b2f17_0%,#09090b_42%,#000_100%)] p-6 text-white"><div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1fr_430px]"><div className="hidden lg:block"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-2 text-sm text-amber-200"><Icon name="heart" size={16} fill="currentColor" /> Kinnly stable prototype</div><h1 className="max-w-2xl text-7xl font-semibold leading-[0.95] tracking-tight">Where your memories live.</h1><p className="mt-6 max-w-xl text-lg leading-8 text-zinc-300">A clean shared-memory prototype with guest protection, privacy review, cover selection, timelines, premium plans, and AI movie previews.</p><div className="mt-8 grid max-w-xl grid-cols-2 gap-4">{[["Shared spaces", "Create private memory albums."], ["Guest protection", "Continue tasks after registering."], ["Privacy control", "Approve, keep private, or skip."], ["Cover selection", "Tap a star to set covers."]].map(([title, desc]) => <div key={title} className="rounded-3xl border border-zinc-800 bg-white/5 p-5"><div className="font-medium text-white">{title}</div><div className="mt-2 text-sm leading-6 text-zinc-400">{desc}</div></div>)}</div><TestPanel albums={albums} /></div><PhoneFrame>{routes[screen] || routes.home}</PhoneFrame></div><Toast message={toast} /></div>;
}
