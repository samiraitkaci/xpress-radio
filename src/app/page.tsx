"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  const [currentShow, setCurrentShow] = useState("Loading...");
  interface Song {
    title: string | undefined;
    artist: string | undefined;
    image: string | null;
  }
  
  const [song, setSong] = useState<Song | null>(null);
  

  useEffect(() => {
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

    fetchNowPlaying();
    const interval = setInterval(fetchNowPlaying, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="text-white font-sans min-h-screen bg-gradient-to-br from-[#8e2de2] via-[#4d0e87] to-[#ff0066] pb-[80px]">
      <header className="sticky top-0 z-50 bg-white text-[#2b0a59] backdrop-blur-md shadow-md border-b border-white/10 py-1.5">
        <div className="w-full px-4 py-2 flex items-center justify-start space-x-6 overflow-x-auto">
          <div className="flex-shrink-0 mr-4">
            <Link href="/">
              <Image src="/xpress-logo-purple.png" alt="Xpress Logo" width={64} height={64} className="cursor-pointer" />
            </Link>
          </div>
          <nav className="overflow-x-auto flex-1 w-full md:w-auto md:flex-nowrap flex items-center space-x-6 text-sm md:text-lg scrollbar-thin scrollbar-thumb-white/40 scrollbar-track-transparent">
            <Link href="https://www.mixcloud.com/xpressradio/">Catch Up</Link>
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

      <section className="relative w-full min-h-[calc(100vh-80px)] text-white overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 z-0" style={{ background: "linear-gradient(135deg, #3e1eaa 0%, #6750ff 45%, #fe30a4 100%)" }} />
        <img src="/x_shapes.svg" alt="" aria-hidden="true" className="absolute inset-0 z-0 w-full h-full object-cover opacity-30" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 flex flex-col items-center justify-center h-full">
          <div className="flex flex-col items-center text-center max-w-xl w-full">
            <img src="/hero.svg" alt="Xpress Hero Logo" className="w-full max-w-[600px] mb-[-40px]" />
            <div className="flex flex-col items-center space-y-3 mt-[-20px]">
              <div className="flex items-center bg-pink-500 text-white font-medium px-5 py-2 rounded-full text-sm shadow-lg">
                <span className="relative flex w-2 h-2 mr-3">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-white opacity-75 animate-ping"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
                On air now: {currentShow}
              </div>
              <Link href="/player">
                <Button className="bg-black hover:bg-pink-600 text-white px-10 py-5 text-xl rounded-full flex items-center gap-2 shadow-xl transition-all duration-200">
                  <Play className="w-6 h-6 fill-white" />
                  <span>Listen Live</span>
                </Button>
              </Link>
            </div>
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
