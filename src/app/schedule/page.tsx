"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";

const daysOfWeek = Array.from({ length: 7 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() + i);
  return {
    label: date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }),
    fullDate: date.toISOString().split("T")[0]
  };
});

export default function SchedulePage() {
  const [schedule, setSchedule] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [song, setSong] = useState(null);
  const [currentShow, setCurrentShow] = useState("Loading...");

  useEffect(() => {
    async function fetchSchedule() {
      try {
        const res = await fetch("https://api.broadcast.radio/api/nowplaying/2916?scheduleLength=true");
        const data = await res.json();
        if (data.success && data.body && data.body.schedule) {
          setSchedule(data.body.schedule);
        }
      } catch (err) {
        console.error("Error fetching schedule:", err);
      }
    }

    async function fetchNowPlaying() {
      try {
        const res = await fetch("https://api.broadcast.radio/api/nowplaying/2916");
        const data = await res.json();

        const show = data.body?.current_show?.title;
        const np = data.body?.now_playing;

        setCurrentShow(show || "Live Show");
        setSong({
          title: np?.title,
          artist: np?.artist,
          image: np?.artworkUrl ? `https://api.broadcast.radio${np.artworkUrl}` : null,
        });
      } catch (err) {
        console.error("Failed to fetch now playing info:", err);
      }
    }

    fetchSchedule();
    fetchNowPlaying();
    const interval = setInterval(fetchNowPlaying, 30000);
    return () => clearInterval(interval);
  }, []);

  const filteredSchedule = schedule.filter(item => {
    const itemDate = new Date(item.start_time_local_tza).toISOString().split("T")[0];
    return itemDate === selectedDate;
  });

  return (
    <main className="text-white font-sans min-h-screen pb-[80px]">
      <header className="sticky top-0 z-50 bg-white text-[#2b0a59] backdrop-blur-md shadow-md border-b border-white/10 py-1.5">
        <div className="w-full px-4 py-2 flex items-center justify-start space-x-6 overflow-x-auto">
          <div className="flex-shrink-0 mr-4">
            <Link href="/">
              <Image src="/xpress-logo-purple.png" alt="Xpress Logo" width={64} height={64} className="cursor-pointer" />
            </Link>
          </div>
          <nav className="overflow-x-auto flex-1 w-full md:w-auto md:flex-nowrap flex items-center space-x-6 text-sm md:text-lg scrollbar-thin scrollbar-thumb-white/40 scrollbar-track-transparent">
            <Link href="#">Shows</Link>
            <Link href="/schedule">Schedule</Link>
            <Link href="#">Presenters</Link>
            <Link href="#">Get Involved</Link>
            <Link href="#">Our Studio</Link>
            <Link href="#">Contact</Link>
            <Link href="#">About</Link>
            <Link href="#culture">
              <Image src="/quench-logo.png" alt="Quench" width={40} height={40} className="object-contain" />
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative w-full min-h-[calc(100vh-80px)] text-white overflow-hidden px-6 pt-10 pb-20">
        <div className="absolute inset-0 z-0" style={{ background: "linear-gradient(135deg, #3e1eaa 0%, #6750ff 45%, #fe30a4 100%)" }} />
        <img src="/x_shapes.svg" alt="" aria-hidden="true" className="absolute inset-0 z-0 w-full h-full object-cover opacity-30" />

        <div className="relative z-10 max-w-5xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-10">Schedule</h1>

          <div className="flex justify-center space-x-2 mb-8 overflow-x-auto">
            {daysOfWeek.map(day => (
              <button
                key={day.fullDate}
                onClick={() => setSelectedDate(day.fullDate)}
                className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${selectedDate === day.fullDate ? 'bg-white text-[#2b0a59]' : 'bg-white/20 text-white hover:bg-white/30'}`}
              >
                {day.label}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            {filteredSchedule.length > 0 ? (
              filteredSchedule.map((item, index) => {
                const show = item.content.find(c => c.contentType.display_name === "Show");
                if (!show) return null;
                const start = new Date(item.start_time_local_tza);
                const end = new Date(item.end_time_local_tza);
                const imageUrl = show?.images?.find(img => img.url)?.url;

                return (
                  <div key={index} className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg flex flex-col md:flex-row items-center gap-6">
                    {imageUrl && (
                      <div className="w-24 h-24 rounded overflow-hidden flex-shrink-0">
                        <Image src={imageUrl} alt="Show" width={96} height={96} className="object-cover w-full h-full" />
                      </div>
                    )}
                    <div>
                      <h2 className="text-2xl font-semibold mb-2">{show.display_title}</h2>
                      <p className="text-sm text-white/80">
                        {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="mt-2 text-white/70">{show.body?.trim()}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-center text-white/70">No shows scheduled for this day.</p>
            )}
          </div>
        </div>
      </section>

      <div className="fixed bottom-0 left-0 w-full z-[1000] bg-white border-t border-gray-200 shadow-md text-black">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {song && (
              <>
                <div className="w-12 h-12 rounded bg-gray-200 overflow-hidden flex-shrink-0">
                  <Image
                    src={song.image || "/fallback-artwork.jpg"}
                    alt="Artwork"
                    width={48}
                    height={48}
                    className="object-cover w-full h-full"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold leading-tight">{song.title || "Now Playing"}</p>
                  <p className="text-xs text-gray-600">{song.artist}</p>
                </div>
              </>
            )}
          </div>

          <Link href="/player">
            <button className="bg-black text-white px-4 py-2 rounded-full hover:bg-pink-600 transition-all">
              <Play className="w-5 h-5 fill-white" />
            </button>
          </Link>
        </div>
      </div>
    </main>
  );
}
