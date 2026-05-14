"use client";

import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "kinnly_beta_albums_v1";
const USER_KEY = "kinnly_beta_user_v1";

const demoPhotos = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1521334726092-b509a19597c6?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
];

const demoAvatars = {
  Amir: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
  Sarah: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
  Mike: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80",
  Leila: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
  Mina: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
  Ryan: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
};

const defaultUser = {
  isLoggedIn: true,
  name: "Amir Forghani",
  email: "amir@example.com",
  plan: "Free",
  avatar: "",
};

function makePhoto(id, src, contributor, createdAt, approved = true) {
  return {
    id,
    src,
    contributor,
    ownerName: contributor,
    createdAt,
    approved,
    keptPrivate: false,
    reviewedBy: approved ? [contributor] : [],
  };
}

const starterAlbums = [
  {
    id: "miami-2026",
    name: "Miami Trip 2026",
    createdAt: "2026-05-10T10:00:00.000Z",
    lastActivityAt: "2026-05-10T11:30:00.000Z",
    contributors: ["Amir", "Sarah", "Mike", "Leila"],
    coverPhotoId: "p1",
    photos: [
      makePhoto("p1", demoPhotos[0], "Sarah", "2026-05-10T10:30:00.000Z"),
      makePhoto("p2", demoPhotos[1], "Mike", "2026-05-10T11:30:00.000Z"),
      makePhoto("p3", demoPhotos[2], "Leila", "2026-05-09T09:30:00.000Z"),
      makePhoto("p4", demoPhotos[3], "Ryan", "2026-05-09T15:30:00.000Z", false),
    ],
  },
  {
    id: "summer-house",
    name: "Summer House",
    createdAt: "2026-05-07T10:00:00.000Z",
    lastActivityAt: "2026-05-07T10:00:00.000Z",
    contributors: ["Amir", "Mina", "Ryan"],
    coverPhotoId: "f1",
    photos: [
      makePhoto("f1", demoPhotos[4], "Amir", "2026-05-07T10:00:00.000Z"),
      makePhoto("f2", demoPhotos[3], "Mina", "2026-05-06T12:00:00.000Z"),
    ],
  },
];

function personKey(name = "") {
  return String(name).trim().toLowerCase().split(" ")[0] || "";
}

function displayName(name = "") {
  const parts = String(name).trim().split(" ").filter(Boolean);
  if (!parts.length) return "Guest";
  return parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0];
}

function uid(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function avatarFor(name, user) {
  if (user?.avatar && personKey(user.name) === personKey(name)) return user.avatar;
  const first = String(name || "").trim().split(" ")[0];
  return demoAvatars[first] || "";
}

function albumLastActivity(album) {
  const created = new Date(album.createdAt || 0).getTime();
  const viewed = new Date(album.lastActivityAt || 0).getTime();
  const latestPhoto = Math.max(0, ...album.photos.map((p) => new Date(p.createdAt || 0).getTime()));
  return Math.max(created, viewed, latestPhoto);
}

function sortedAlbums(albums) {
  return [...albums].sort((a, b) => albumLastActivity(b) - albumLastActivity(a));
}

function latestActivityPhoto(album) {
  return [...album.photos].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0] || null;
}

function albumActivityText(album) {
  const pending = album.photos.filter((p) => !p.approved && !p.keptPrivate).length;
  const latest = latestActivityPhoto(album);
  if (pending) return `${pending} waiting for review`;
  if (latest) return `${displayName(latest.contributor)} added a memory`;
  return "Ready for your first memory";
}

function albumCover(album) {
  return album.photos.find((p) => p.id === album.coverPhotoId) || album.photos.find((p) => p.approved) || album.photos[0];
}

function contributorLastActivity(album, person) {
  const times = album.photos
    .filter((p) => personKey(p.contributor) === personKey(person))
    .map((p) => new Date(p.createdAt || 0).getTime());

  return Math.max(0, ...times);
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

function Icon({ name, size = 18, className = "" }) {
  const base = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
  };

  const icons = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </>
    ),
    back: (
      <>
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </>
    ),
    check: <path d="m20 6-11 11-5-5" />,
    close: (
      <>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </>
    ),
    crown: (
      <>
        <path d="m2 6 5 5 5-8 5 8 5-5-2 13H4L2 6Z" />
        <path d="M4 19h16" />
      </>
    ),
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />,
    image: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),
    upload: (
      <>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <path d="m17 8-5-5-5 5" />
        <path d="M12 3v12" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 16H6L5 6" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.9" />
      </>
    ),
  };

  return <svg {...base}>{icons[name] || icons.heart}</svg>;
}

function Avatar({ name, src = "", user, size = "sm", className = "" }) {
  const sizes = {
    xs: "h-7 w-7 text-[10px]",
    sm: "h-8 w-8 text-xs",
    md: "h-12 w-12 text-sm",
    lg: "h-20 w-20 text-3xl",
  };

  const image = src || avatarFor(name, user);

  if (image) {
    return (
      <img
        src={image}
        alt={displayName(name)}
        className={`${sizes[size]} rounded-full border border-zinc-950 object-cover shadow-lg ${className}`}
      />
    );
  }

  return (
    <div className={`${sizes[size]} flex items-center justify-center rounded-full border border-zinc-950 bg-amber-300 font-semibold text-zinc-950 shadow-lg ${className}`}>
      {(name || "K")[0].toUpperCase()}
    </div>
  );
}

function Button({ children, onClick, variant = "primary", className = "", disabled = false }) {
  const style =
    variant === "primary"
      ? "bg-amber-300 text-zinc-950 hover:bg-amber-200"
      : "border border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-12 w-full items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-40 ${style} ${className}`}
    >
      {children}
    </button>
  );
}

function Header({ user, setScreen }) {
  return (
    <div className="flex items-center justify-between border-b border-zinc-900 px-5 py-2">
      <button type="button" onClick={() => setScreen("home")} className="text-left">
        <div className="text-xl font-semibold tracking-tight text-white">Kinnly</div>
        <div className="text-[10px] text-amber-300/75">Where your memories live.</div>
      </button>

      <button
        type="button"
        onClick={() => setScreen("profile")}
        className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5"
      >
        <div className="text-right leading-none">
          <div className="max-w-[92px] truncate text-xs font-medium text-zinc-200">
            {displayName(user.name)}
          </div>
          <div className="mt-0.5 text-[9px] uppercase tracking-[0.18em] text-zinc-400">
            signed in
          </div>
        </div>
        <Avatar name={user.name} src={user.avatar} user={user} size="sm" />
      </button>
    </div>
  );
}

function Page({ children }) {
  return <div className="px-5 pt-5 pb-8">{children}</div>;
}

function Back({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-400">
      <Icon name="back" size={16} /> Back
    </button>
  );
}

function StatTile({ label, value, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-[1.7rem] border border-zinc-800 bg-zinc-900/60 px-3 py-[15px] text-center transition hover:border-amber-300/20 hover:bg-zinc-800/70"
    >
      <div className="flex min-h-[52px] flex-col items-center justify-center">
        <div className="flex min-h-[20px] items-center justify-center text-[1.1rem] font-medium tracking-tight text-amber-300">
          {value}
        </div>
        <div className="mt-1 whitespace-nowrap text-[9px] tracking-[0.08em] text-zinc-400">
          {label}
        </div>
      </div>
    </button>
  );
}

function ExpandableSection({ title, subtitle, items, renderItem, allowClear = false }) {
  const [expanded, setExpanded] = useState(false);
  const [hidden, setHidden] = useState([]);
  const [confirm, setConfirm] = useState(null);

  const visible = items.filter((item) => !hidden.includes(item.id));
  const shown = expanded ? visible : visible.slice(0, 1);

  return (
    <div className="rounded-[1.8rem] border border-zinc-800 bg-zinc-900/50 p-3.5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-white">{title}</div>
          <div className="mt-1 text-xs text-zinc-500">{subtitle}</div>
        </div>

        <div className="flex items-center gap-2.5">
          {allowClear && visible.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirm("all")}
              className="rounded-full border border-zinc-800 bg-black/20 px-2.5 py-1 text-[10px] text-zinc-500 transition hover:text-red-200"
            >
              clear all
            </button>
          )}

          {visible.length > 1 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800 bg-black/20 text-zinc-400 transition hover:text-amber-200"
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
                onClick={() => setConfirm(item.id)}
                className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/30 text-zinc-500 transition hover:text-red-200"
              >
                <Icon name="close" size={11} />
              </button>
            )}
          </div>
        ))}
      </div>

      {confirm && (
        <ConfirmModal
          title={confirm === "all" ? "Clear all notifications?" : "Clear this notification?"}
          message="This only clears homepage activity notifications. It will not delete memories or photos."
          confirmLabel={confirm === "all" ? "Clear all" : "Clear notification"}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            setHidden(confirm === "all" ? items.map((i) => i.id) : [...hidden, confirm]);
            setConfirm(null);
          }}
        />
      )}
    </div>
  );
}

function ActivityAvatar({ album, user }) {
  const latest = latestActivityPhoto(album);
  const userInMemory = user?.isLoggedIn && album.contributors.some((n) => personKey(n) === personKey(user.name));
  const contributor = userInMemory ? user.name : latest?.contributor || album.contributors[0];
  const src = userInMemory ? user.avatar || avatarFor(contributor) : avatarFor(contributor, user);

  return (
    <div className="relative shrink-0">
      <Avatar name={contributor} src={src} user={user} size="xs" className="border-amber-300/20" />
      <div className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-zinc-950 bg-amber-300 text-zinc-950">
        <Icon name="heart" size={7} />
      </div>
    </div>
  );
}

function ContributorStack({ album, user, openAlbum, goHome }) {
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
            <Avatar name={person} src={avatarFor(person, user)} user={user} size="xs" />
          </div>
        ))}
      </button>

      {open && (
        <div
          role="button"
          tabIndex={0}
          onClick={(event) => {
            event.stopPropagation();
            setOpen(false);
            goHome();
          }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-xl"
        >
          <div className="w-full rounded-[2rem] border border-white/10 bg-zinc-950/90 p-5 shadow-2xl">
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-[0.18em] text-amber-200/70">
                People in this memory
              </div>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setOpen(false);
                  openAlbum(album.id);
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
                  <Avatar name={person} src={avatarFor(person, user)} user={user} size="lg" className="mx-auto" />
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setOpen(false);
                      openAlbum(album.id);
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
      )}
    </>
  );
}

function AlbumRow({ album, user, openAlbum, goHome }) {
  const cover = albumCover(album);

  return (
    <div className="flex w-full items-center gap-3 rounded-3xl border border-zinc-800 bg-zinc-900/70 p-3 text-left transition hover:bg-zinc-800/80">
      <img src={cover?.src || demoPhotos[0]} alt="" className="h-16 w-16 rounded-2xl object-cover" />

      <div className="min-w-0 flex-1">
        <button type="button" onClick={() => openAlbum(album.id)} className="block max-w-full text-left">
          <div className="truncate font-medium text-white transition hover:text-amber-200">{album.name}</div>
          <div className="mt-1 text-xs text-zinc-400">
            {album.photos.length} memories • {album.contributors.length} people
          </div>
        </button>

        <ContributorStack album={album} user={user} openAlbum={openAlbum} goHome={goHome} />

        <div className="mt-1 text-xs text-amber-300/80">{albumActivityText(album)}</div>
      </div>

      <button type="button" onClick={() => openAlbum(album.id)} className="text-zinc-400 transition hover:text-amber-200">
        <Icon name="arrow" size={18} />
      </button>
    </div>
  );
}

function Home({ user, albums, setScreen, openAlbum }) {
  const sharedAlbums = useMemo(() => sortedAlbums(albums), [albums]);
  const photoCount = albums.flatMap((a) => a.photos).length;

  return (
    <Page>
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
        <Button onClick={() => setScreen("create")}>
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
            onClick={() => setScreen("how")}
            className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-white/[0.03] px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.04em] text-amber-100/85 transition hover:bg-amber-300/[0.08]"
          >
            <span className="whitespace-nowrap">How it works</span>
            <span className="flex h-4 w-4 items-center justify-center rounded-full border border-amber-200/15 text-amber-200/80">
              <Icon name="arrow" size={9} />
            </span>
          </button>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-3 gap-3">
        <StatTile label="Shared Albums" value={sharedAlbums.length} onClick={() => setScreen("albums")} />
        <StatTile label="Total Photos" value={photoCount} onClick={() => setScreen("timeline")} />
        <StatTile label="Premium" value={<Icon name="crown" size={18} />} onClick={() => setScreen("plans")} />
      </div>

      <div className="mt-5">
        <ExpandableSection
          title="Shared Memories"
          subtitle="Private albums shared with your people."
          items={sharedAlbums.slice(0, 4)}
          renderItem={(album) => (
            <AlbumRow album={album} user={user} openAlbum={openAlbum} goHome={() => setScreen("home")} />
          )}
        />
      </div>

      <div className="mt-4">
        <ExpandableSection
          title="Recent Activity"
          subtitle="Your memories stay active together."
          items={sharedAlbums.slice(0, 3)}
          allowClear
          renderItem={(album) => (
            <div className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-black/20 px-3 py-2.5">
              <ActivityAvatar album={album} user={user} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] text-zinc-300">{albumActivityText(album)}</div>
                <div className="mt-0.5 text-[10px] tracking-[0.08em] text-zinc-500">{album.name}</div>
              </div>
            </div>
          )}
        />
      </div>

      <div className="pb-10" />
    </Page>
  );
}

function HowItWorks({ setScreen }) {
  const steps = [
    ["plus", "Create", "Start a private shared memory for a trip, event, or family moment."],
    ["upload", "Upload", "Everyone adds photos or captures new moments in one simple place."],
    ["heart", "Share", "Review what includes you, keep moments private, and relive everything together."],
  ];

  return (
    <Page>
      <Back onClick={() => setScreen("home")} />

      <div className="inline-flex rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1 text-[10px] tracking-[0.16em] text-amber-200/80">
        HOW IT WORKS
      </div>

      <h2 className="mt-4 text-[2.3rem] font-semibold leading-[1.02] tracking-tight">
        Share memories
        <span className="block text-amber-100/95">beautifully together.</span>
      </h2>

      <p className="mt-4 max-w-[290px] text-[13px] leading-6 text-zinc-400">
        A simple private space where everyone can contribute while still giving you control over memories that include you.
      </p>

      <div className="mt-8 space-y-4">
        {steps.map(([icon, title, text], index) => (
          <div key={title} className="rounded-[1.9rem] border border-zinc-800 bg-gradient-to-b from-zinc-900 to-black/80 p-5">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-[1rem] border border-amber-300/20 bg-amber-300/10 text-amber-200">
                <Icon name={icon} size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-amber-300/20 bg-amber-300/10 text-[9px] text-amber-200">
                    0{index + 1}
                  </span>
                  <h3 className="text-base font-semibold text-white">{title}</h3>
                </div>
                <p className="mt-2 text-[13px] leading-6 text-zinc-400">{text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Button onClick={() => setScreen("create")} className="mt-6">
        Create a memory <Icon name="arrow" className="ml-2" size={18} />
      </Button>
    </Page>
  );
}

function Profile({ user, setUser, setScreen, albums }) {
  async function changeProfilePhoto(files) {
    const file = Array.from(files || [])[0];
    if (!file || !file.type.startsWith("image/")) return;
    const avatar = await readFile(file);
    setUser({ ...user, avatar });
  }

  const uploaded = albums.flatMap((a) => a.photos).filter((p) => personKey(p.contributor) === personKey(user.name));
  const privatePhotos = albums.flatMap((a) => a.photos).filter((p) => p.keptPrivate && personKey(p.contributor) === personKey(user.name));
  const waiting = albums.flatMap((a) => a.photos).filter((p) => !p.approved && !p.keptPrivate);

  return (
    <Page>
      <Back onClick={() => setScreen("home")} />
      <h2 className="text-3xl font-semibold">Your profile</h2>
      <p className="mt-2 text-sm leading-6 text-zinc-400">Manage your memories, activity, and privacy settings.</p>

      <div className="mt-6 rounded-[2rem] border border-zinc-800 bg-zinc-900 p-5">
        <div className="flex items-center gap-4">
          <label className="group relative cursor-pointer">
            <Avatar name={user.name} src={user.avatar} user={user} size="lg" />
            <input type="file" accept="image/*" className="hidden" onChange={(e) => changeProfilePhoto(e.target.files)} />
            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-[10px] uppercase tracking-[0.14em] text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
              change
            </div>
          </label>

          <div>
            <div className="text-xl font-semibold text-white">{displayName(user.name)}</div>
            <div className="mt-1 text-sm text-zinc-400">{user.email}</div>
            <button
              type="button"
              onClick={() => setScreen("plans")}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-[11px] tracking-[0.14em] text-amber-200"
            >
              <Icon name="crown" size={11} />
              {user.plan === "Free" ? "FREE PLAN" : user.plan.toUpperCase()}
              <Icon name="arrow" size={10} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <ProfileStat label="Shared Albums" value={albums.length} />
        <ProfileStat label="Photos Uploaded" value={uploaded.length} />
        <ProfileStat label="Reviewed" value={uploaded.length} />
        <ProfileStat label="Kept Private" value={privatePhotos.length} />
      </div>

      <div className="mt-5 rounded-[1.8rem] border border-zinc-800 bg-zinc-900/70 p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-white">Privacy Controls</div>
            <div className="mt-1 text-xs text-zinc-400">You control what memories include you.</div>
          </div>
          <div className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-[10px] tracking-[0.14em] text-amber-200">
            PRIVATE
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <ProfileRow title="Photos I kept private" subtitle="Only visible to you" value={privatePhotos.length} />
          <ProfileRow title="Photos waiting for review" subtitle="Review before appearing in memories" value={waiting.length} />
        </div>
      </div>
    </Page>
  );
}

function ProfileStat({ label, value }) {
  return (
    <div className="rounded-[1.5rem] border border-zinc-800 bg-zinc-900/70 p-4">
      <div className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">{label}</div>
      <div className="mt-2 text-3xl font-semibold text-white">{value}</div>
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
      <div className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-400">
        {value}
      </div>
    </div>
  );
}

function Plans({ user, setUser, setScreen }) {
  const [selected, setSelected] = useState(user.plan || "Free");
  const plans = [
    ["Free", "$0", "Start simple", ["Up to 5 shared albums", "Download individual photos"]],
    ["Premium", "$4.99", "More room for memories", ["Unlimited shared albums", "Download full memories"]],
    ["Video + AI", "+$2.50", "Add video tools", ["Upload videos", "AI movie creation"]],
  ];

  return (
    <Page>
      <Back onClick={() => setScreen("profile")} />
      <div className="inline-flex rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1 text-[10px] tracking-[0.16em] text-amber-200/80">
        MONTHLY OPTIONS
      </div>

      <h2 className="mt-4 text-[2.25rem] font-semibold leading-[1.02]">
        Choose what fits
        <span className="block text-amber-100/95">your memories.</span>
      </h2>

      <div className="mt-6 space-y-3">
        {plans.map(([name, price, note, features]) => (
          <button
            key={name}
            type="button"
            onClick={() => setSelected(name)}
            className={`w-full rounded-[1.7rem] border p-4 text-left transition ${
              selected === name ? "border-amber-300/35 bg-amber-300/10" : "border-zinc-800 bg-zinc-900/70"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                    selected === name ? "border-amber-300 bg-amber-300 text-zinc-950" : "border-zinc-700 text-zinc-600"
                  }`}>
                    {selected === name && <Icon name="check" size={12} />}
                  </div>
                  <div className="text-base font-semibold text-white">{name}</div>
                </div>
                <div className="mt-1 pl-7 text-xs text-zinc-500">{note}</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-semibold text-amber-200">{price}</div>
                <div className="mt-1 text-[10px] uppercase tracking-[0.14em] text-zinc-500">/mo</div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5 pl-7">
              {features.map((f) => (
                <span key={f} className="rounded-full border border-white/8 bg-white/[0.03] px-2.5 py-1 text-[10px] text-zinc-400">
                  {f}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      <Button
        onClick={() => {
          setUser({ ...user, plan: selected });
          setScreen("profile");
        }}
        className="mt-6"
      >
        Continue with {selected}
      </Button>
    </Page>
  );
}

function CreateMemory({ setScreen, createAlbum }) {
  const [name, setName] = useState("");

  return (
    <Page>
      <Back onClick={() => setScreen("home")} />
      <h2 className="text-3xl font-semibold">Create your memory</h2>
      <p className="mt-2 text-sm leading-6 text-zinc-400">
        Create a private shared memory, invite your people, capture and collect moments together.
      </p>

      <div className="mt-6">
        <label className="text-[10px] uppercase tracking-[0.22em] text-zinc-600">Memory name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full rounded-[1.7rem] border border-zinc-800 bg-transparent px-4 py-4 text-zinc-100 outline-none focus:border-amber-300/50"
        />
      </div>

      <Button onClick={() => createAlbum(name)} disabled={!name.trim()} className="mt-8">
        Continue <Icon name="arrow" className="ml-2" size={18} />
      </Button>
    </Page>
  );
}

function AlbumScreen({ album, user, setScreen, updateAlbum }) {
  const [showUpload, setShowUpload] = useState(false);
  const [zoom, setZoom] = useState(null);
  const [confirm, setConfirm] = useState(null);

  if (!album) {
    return (
      <Page>
        <h2 className="text-2xl font-semibold">Memory not found</h2>
        <Button onClick={() => setScreen("home")} className="mt-6">Back home</Button>
      </Page>
    );
  }

  const pending = album.photos.filter((p) => !p.approved && !p.keptPrivate);
  const approved = album.photos.filter((p) => p.approved);
  const currentPending = pending[0];

  function patchPhoto(photoId, patch) {
    updateAlbum({
      ...album,
      lastActivityAt: new Date().toISOString(),
      photos: album.photos.map((p) => (p.id === photoId ? { ...p, ...patch } : p)),
    });
  }

  async function upload(files) {
    const selected = Array.from(files || []).filter((file) => file.type.startsWith("image/"));
    if (!selected.length) return;
    const newPhotos = await Promise.all(
      selected.map(async (file) =>
        makePhoto(uid("photo"), await readFile(file), user.name, new Date().toISOString(), false)
      )
    );
    updateAlbum({
      ...album,
      contributors: Array.from(new Set([...album.contributors, user.name])),
      coverPhotoId: album.coverPhotoId || newPhotos[0]?.id,
      lastActivityAt: new Date().toISOString(),
      photos: [...newPhotos, ...album.photos],
    });
    setShowUpload(false);
  }

  return (
    <Page>
      <Back onClick={() => setScreen("home")} />

      <div className="rounded-[2rem] border border-zinc-800 bg-zinc-900/70 p-5">
        <h2 className="text-2xl font-semibold">{album.name}</h2>
        <p className="mt-1 text-sm text-zinc-400">{approved.length} photos • {pending.length} pending</p>
        {pending.length > 0 && (
          <p className="mt-2 text-xs leading-5 text-amber-200/70">
            Review photos you appear in. You decide what includes you.
          </p>
        )}
      </div>

      <div className="mt-4 grid gap-3">
        <Button onClick={() => setShowUpload(true)}>
          <Icon name="upload" className="mr-2" size={18} /> Upload memories
        </Button>
        <Button variant="secondary" onClick={() => setScreen("plans")}>
          <Icon name="crown" className="mr-2" size={18} /> Premium options
        </Button>
      </div>

      {currentPending && (
        <div className="mt-4 rounded-[2rem] border border-amber-300/25 bg-amber-300/10 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-amber-100">Are you in this photo?</div>
              <div className="text-xs text-amber-100/70">You decide what memories include you.</div>
            </div>
          </div>

          <img src={currentPending.src} alt="" className="h-64 w-full rounded-[1.5rem] object-cover" />

          <div className="mt-4 grid grid-cols-3 gap-2">
            <button className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-2 text-[11px]" onClick={() => patchPhoto(currentPending.id, { approved: true })}>Not me</button>
            <button className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-2 text-[11px]" onClick={() => patchPhoto(currentPending.id, { keptPrivate: true })}>Keep private</button>
            <button className="rounded-full bg-amber-300 px-3 py-2 text-[11px] font-semibold text-zinc-950" onClick={() => patchPhoto(currentPending.id, { approved: true })}>Approve</button>
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3 pb-20">
        {approved.map((photo) => (
          <button key={photo.id} type="button" onClick={() => setZoom(photo)} className="relative overflow-hidden rounded-[1.7rem] border border-zinc-800 bg-zinc-900">
            <img src={photo.src} alt="" className="h-40 w-full object-cover" />
            <div className="absolute bottom-2 left-2 rounded-full bg-black/45 px-2.5 py-1 text-[11px] text-amber-200/85 backdrop-blur">
              {displayName(photo.contributor)}
            </div>
          </button>
        ))}
      </div>

      {showUpload && (
        <div className="absolute inset-0 z-30 flex items-end bg-black/70 p-3 backdrop-blur-sm">
          <div className="w-full rounded-[2rem] border border-zinc-800 bg-zinc-950 p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xl font-semibold">Add photos</div>
                <div className="text-sm text-zinc-400">Upload photos from this phone.</div>
              </div>
              <button onClick={() => setShowUpload(false)} className="rounded-full bg-zinc-900 p-2">
                <Icon name="close" size={18} />
              </button>
            </div>
            <label className="mt-4 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-2xl bg-amber-300 px-4 py-3 text-sm font-semibold text-zinc-950">
              Upload
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
            </label>
          </div>
        </div>
      )}

      {zoom && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm" onClick={() => setZoom(null)}>
          <div className="relative w-full overflow-hidden rounded-[2rem] border border-zinc-800 bg-zinc-950">
            <img src={zoom.src} alt="" className="max-h-[620px] w-full bg-black object-contain" />
            <button
              onClick={(e) => {
                e.stopPropagation();
                setConfirm(zoom.id);
              }}
              className="absolute right-4 bottom-4 rounded-full bg-black/50 p-3 text-red-200 backdrop-blur"
            >
              <Icon name="trash" />
            </button>
          </div>
        </div>
      )}

      {confirm && (
        <ConfirmModal
          title="Delete this photo?"
          message="This removes the photo from this prototype memory."
          confirmLabel="Delete photo"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            updateAlbum({ ...album, photos: album.photos.filter((p) => p.id !== confirm) });
            setConfirm(null);
            setZoom(null);
          }}
        />
      )}
    </Page>
  );
}

function Albums({ albums, openAlbum, setScreen }) {
  return (
    <Page>
      <Back onClick={() => setScreen("home")} />
      <h2 className="text-3xl font-semibold">Shared Memories</h2>
      <p className="mt-1 text-sm text-zinc-400">Your memories, beautifully organized.</p>

      <div className="mt-6 grid grid-cols-2 gap-4">
        {sortedAlbums(albums).map((album) => {
          const cover = albumCover(album);
          return (
            <button key={album.id} onClick={() => openAlbum(album.id)} className="overflow-hidden rounded-[1.75rem] border border-zinc-800 bg-zinc-900 text-left">
              <img src={cover?.src || demoPhotos[0]} alt="" className="h-32 w-full object-cover" />
              <div className="p-3">
                <div className="truncate text-sm font-medium text-white">{album.name}</div>
                <div className="mt-1 text-xs text-zinc-400">{album.photos.length} memories</div>
              </div>
            </button>
          );
        })}
      </div>
    </Page>
  );
}

function Timeline({ albums, setScreen }) {
  const photos = albums.flatMap((album) => album.photos.filter((p) => p.approved).map((p) => ({ ...p, albumName: album.name })));

  return (
    <Page>
      <Back onClick={() => setScreen("home")} />
      <h2 className="text-3xl font-semibold">Photo timeline</h2>
      <p className="mt-1 text-sm text-zinc-400">A quiet view of memories by date.</p>

      <div className="mt-7 grid grid-cols-4 gap-2">
        {photos.map((photo) => (
          <div key={photo.id} className="relative overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-900">
            <img src={photo.src} alt="" className="h-20 w-full object-cover" />
          </div>
        ))}
      </div>
    </Page>
  );
}

function ConfirmModal({ title, message, confirmLabel, onCancel, onConfirm }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm">
      <div className="w-full rounded-[2rem] border border-white/10 bg-zinc-950/95 p-5 text-white shadow-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-red-300/20 bg-red-500/10 text-red-300">
          <Icon name="trash" size={20} />
        </div>
        <div className="text-center text-xl font-semibold">{title}</div>
        <p className="mx-auto mt-2 max-w-[260px] text-center text-sm leading-6 text-zinc-400">{message}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={onCancel} className="rounded-2xl border border-zinc-800 bg-white/5 px-4 py-3 text-sm font-semibold text-zinc-300">Cancel</button>
          <button onClick={onConfirm} className="rounded-2xl border border-red-300/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200">{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

function PhoneFrame({ children }) {
  return (
    <div className="mx-auto w-full max-w-[390px] rounded-[2.5rem] border border-zinc-800 bg-zinc-950 p-3 shadow-2xl">
      <div className="relative h-[760px] overflow-hidden rounded-[2rem] border border-zinc-800 bg-[#0b0b0f]">
        <div className="h-full overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function KinnlyApp() {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(defaultUser);
  const [albums, setAlbums] = useState(starterAlbums);
  const [screen, setScreen] = useState("home");
  const [activeAlbumId, setActiveAlbumId] = useState(starterAlbums[0].id);

  useEffect(() => {
    setMounted(true);

    try {
      const savedUser = localStorage.getItem(USER_KEY);
      const savedAlbums = localStorage.getItem(STORAGE_KEY);
      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedAlbums) setAlbums(JSON.parse(savedAlbums));
    } catch {
      // local prototype only
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }, [mounted, user]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(albums));
  }, [mounted, albums]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        Loading Kinnly...
      </div>
    );
  }

  const activeAlbum = albums.find((album) => album.id === activeAlbumId) || albums[0];

  function openAlbum(id) {
    setActiveAlbumId(id);
    setAlbums((current) =>
      current.map((album) => (album.id === id ? { ...album, lastActivityAt: new Date().toISOString() } : album))
    );
    setScreen("album");
  }

  function updateAlbum(updatedAlbum) {
    setAlbums((current) => current.map((album) => (album.id === updatedAlbum.id ? updatedAlbum : album)));
  }

  function createAlbum(name) {
    const now = new Date().toISOString();
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || uid("memory");
    const album = {
      id,
      name: name.trim(),
      createdAt: now,
      lastActivityAt: now,
      contributors: [user.name],
      coverPhotoId: "",
      photos: [],
    };
    setAlbums([album, ...albums]);
    setActiveAlbumId(id);
    setScreen("album");
  }

  let content = null;

  if (screen === "home") {
    content = <Home user={user} albums={albums} setScreen={setScreen} openAlbum={openAlbum} />;
  } else if (screen === "how") {
    content = <HowItWorks setScreen={setScreen} />;
  } else if (screen === "profile") {
    content = <Profile user={user} setUser={setUser} setScreen={setScreen} albums={albums} />;
  } else if (screen === "plans") {
    content = <Plans user={user} setUser={setUser} setScreen={setScreen} />;
  } else if (screen === "create") {
    content = <CreateMemory setScreen={setScreen} createAlbum={createAlbum} />;
  } else if (screen === "albums") {
    content = <Albums albums={albums} openAlbum={openAlbum} setScreen={setScreen} />;
  } else if (screen === "timeline") {
    content = <Timeline albums={albums} setScreen={setScreen} />;
  } else if (screen === "album") {
    content = <AlbumScreen album={activeAlbum} user={user} setScreen={setScreen} updateAlbum={updateAlbum} />;
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#3b2f17_0%,#09090b_42%,#000_100%)] p-6 text-white">
      <PhoneFrame>
        <Header user={user} setScreen={setScreen} />
        {content}
      </PhoneFrame>
    </div>
  );
}
