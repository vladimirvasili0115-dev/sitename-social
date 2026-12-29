"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

// Voice of a PK table through the voice server (Edge Function "pk-voice" + Cloudflare SFU, paket-UB). A fighter sends the microphone once,
// whatever the number of listeners; every listener has one separate connection per fighter of THIS table, so two tables can never mix.
type Reply = { on?: boolean; ok?: boolean; error?: string; session?: string; sig?: string; sdp?: string };
async function ask(body: Record<string, unknown>): Promise<Reply | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.functions.invoke("pk-voice", { method: "POST", body });
  if (!error) return data as Reply;
  return (error as { context?: { status?: number } }).context?.status === 404 ? { on: false, error: "off" } : null;
}
let known: boolean | undefined; // asked once per visit
// true: the voice server is ready; false: it is not set up (the old direct connections are used); undefined: not answered yet.
export function usePkVoiceServer(): boolean | undefined {
  const [on, setOn] = useState(known);
  useEffect(() => {
    if (known !== undefined) return;
    let live = true; let timer = 0;
    const go = async () => {
      const got = await ask({ do: "ping" });
      if (typeof got?.on === "boolean") known = got.on;
      if (!live) return;
      if (known === undefined) timer = window.setTimeout(() => void go(), 4000); else setOn(known);
    };
    void go();
    return () => { live = false; window.clearTimeout(timer); };
  }, []);
  return on;
}

const STUN: RTCIceServer = { urls: "stun:stun.cloudflare.com:3478" };
const LIMIT = 12000;
// The offer / answer must hold the network addresses: wait for them, 1.5 seconds at most.
const gathered = (pc: RTCPeerConnection) => new Promise<void>((done) => {
  if (pc.iceGatheringState === "complete") { done(); return; }
  const timer = window.setTimeout(done, 1500);
  pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { window.clearTimeout(timer); done(); } });
});
const connected = (pc: RTCPeerConnection) => new Promise<boolean>((done) => {
  if (pc.connectionState === "connected") { done(true); return; }
  const timer = window.setTimeout(() => done(false), LIMIT);
  pc.addEventListener("connectionstatechange", () => {
    if (pc.connectionState === "connected" || pc.connectionState === "failed" || pc.connectionState === "closed") { window.clearTimeout(timer); done(pc.connectionState === "connected"); }
  });
});
function level(analyser: AnalyserNode): number {
  const data = new Uint8Array(analyser.fftSize);
  analyser.getByteTimeDomainData(data);
  let peak = 0;
  for (let i = 0; i < data.length; i += 1) peak = Math.max(peak, Math.abs(data[i] - 128));
  return peak / 128;
}
type Ear = { ver: number; pc: RTCPeerConnection | null; audio: HTMLAudioElement; analyser: AnalyserNode | null; timer: number; tries: number; dead: boolean };

export function usePkVoice({ active, pk, myId, canSend, voices, hear, ice }: { active: boolean; pk: string; myId: string; canSend: boolean; voices: Record<string, number>; hear: (id: string) => boolean; ice?: RTCIceServer[] | null }) {
  const [micOn, setMicOn] = useState(false);
  const [track, setTrack] = useState<MediaStreamTrack | null>(null);
  const [speaking, setSpeaking] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState(false);
  const live = useRef({ canSend, micOn, hear, ice }); live.current = { canSend, micOn, hear, ice };
  const stream = useRef<MediaStream | null>(null);
  const micLevel = useRef<AnalyserNode | null>(null);
  const ctx = useRef<AudioContext | null>(null);
  const ears = useRef(new Map<string, Ear>());

  useEffect(() => { setSupported(typeof RTCPeerConnection !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia)); }, []);
  const meter = useCallback((source: MediaStream): AnalyserNode | null => {
    try {
      if (!ctx.current) ctx.current = new AudioContext();
      if (ctx.current.state === "suspended") void ctx.current.resume();
      const analyser = ctx.current.createAnalyser(); analyser.fftSize = 512;
      ctx.current.createMediaStreamSource(source).connect(analyser);
      return analyser;
    } catch { return null; } // the speaking ring is optional
  }, []);
  const open = useCallback(() => new RTCPeerConnection({ iceServers: [STUN, ...(live.current.ice ?? [])], bundlePolicy: "max-bundle" }), []);

  const asking = useRef(false);
  const gone = useRef(false);
  const toggle = useCallback(async () => {
    if (live.current.micOn) { setMicOn(false); return; }
    if (asking.current) return;
    if (stream.current) { setMicOn(true); return; }
    asking.current = true;
    try {
      const got = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (gone.current) { got.getTracks().forEach((item) => item.stop()); return; } // the table was closed while the browser was asking
      stream.current = got;
      micLevel.current = meter(got);
      setTrack(got.getAudioTracks()[0] ?? null);
      setError(null); setMicOn(true);
    } catch { setError("mic"); } finally { asking.current = false; }
  }, [meter]);
  const release = useCallback(() => {
    setMicOn(false); setTrack(null);
    stream.current?.getTracks().forEach((item) => item.stop());
    stream.current = null; micLevel.current = null;
  }, []);

  // ---- my microphone: sent once, from the first time it is switched on; while it is off, silence is sent
  const talks = active && canSend && Boolean(track);
  useEffect(() => {
    if (!talks || !track) return;
    let stop = false; let pc: RTCPeerConnection | null = null; let timer = 0; let tries = 0;
    const again = () => { if (stop) return; window.clearTimeout(timer); tries += 1; timer = window.setTimeout(() => void go(), Math.min(1000 * 2 ** (tries - 1), 10000)); };
    const go = async () => {
      pc?.close();
      const mine = open(); pc = mine;
      try {
        const line = mine.addTransceiver(track, { direction: "sendonly", sendEncodings: [{ maxBitrate: 32000 }] });
        await mine.setLocalDescription(await mine.createOffer());
        await gathered(mine);
        if (stop || pc !== mine) return;
        const made = await ask({ do: "talk", pk, mid: line.mid, sdp: mine.localDescription?.sdp });
        if (stop || pc !== mine) return;
        if (!made?.sdp) { if (made?.error !== "over" && made?.error !== "fighter") again(); return; }
        await mine.setRemoteDescription({ type: "answer", sdp: made.sdp });
        if (!(await connected(mine))) { if (pc === mine) again(); return; }
        const ready = await ask({ do: "ready", pk, session: made.session, sig: made.sig });
        if (stop || pc !== mine) return;
        if (!ready?.ok) { if (ready?.error !== "over" && ready?.error !== "fighter") again(); return; }
        tries = 0;
        let lost = 0;
        mine.addEventListener("connectionstatechange", () => {
          window.clearTimeout(lost);
          if (pc !== mine) return;
          if (mine.connectionState === "failed") again(); else if (mine.connectionState === "disconnected") lost = window.setTimeout(() => { if (pc === mine && mine.connectionState !== "connected") again(); }, 5000);
        });
      } catch { if (pc === mine) again(); }
    };
    void go();
    return () => { stop = true; window.clearTimeout(timer); pc?.close(); pc = null; };
  }, [talks, track, pk, open]);

  // ---- the fighters of this table: one connection for each; a new number after the name = the fighter has reconnected
  const drop = useCallback((id: string) => {
    const ear = ears.current.get(id);
    if (!ear) return;
    ears.current.delete(id); ear.dead = true;
    window.clearTimeout(ear.timer); ear.pc?.close(); ear.audio.pause(); ear.audio.srcObject = null;
  }, []);
  const listen = useCallback(async (id: string, ear: Ear) => {
    const again = () => { if (ear.dead) return; window.clearTimeout(ear.timer); ear.tries += 1; ear.timer = window.setTimeout(() => void listen(id, ear), Math.min(1000 * 2 ** (ear.tries - 1), 10000)); };
    ear.pc?.close();
    const pc = open(); ear.pc = pc;
    const off = () => ear.dead || ear.pc !== pc;
    pc.ontrack = (event) => {
      if (off()) return;
      const sound = new MediaStream([event.track]);
      ear.audio.srcObject = sound;
      void ear.audio.play().catch(() => undefined);
      ear.analyser = meter(sound);
    };
    try {
      const made = await ask({ do: "listen", pk, user: id });
      if (off()) return;
      if (!made?.sdp) { if (made?.error !== "over") again(); return; }
      await pc.setRemoteDescription({ type: "offer", sdp: made.sdp });
      await pc.setLocalDescription(await pc.createAnswer());
      await gathered(pc);
      if (off()) return;
      const done = await ask({ do: "answer", pk, user: id, session: made.session, sig: made.sig, sdp: pc.localDescription?.sdp });
      if (off()) return;
      if (!done?.ok || !(await connected(pc))) { if (!off()) again(); return; }
      ear.tries = 0;
      let lost = 0;
      pc.addEventListener("connectionstatechange", () => {
        window.clearTimeout(lost);
        if (off()) return;
        if (pc.connectionState === "failed") again(); else if (pc.connectionState === "disconnected") lost = window.setTimeout(() => { if (!off() && pc.connectionState !== "connected") again(); }, 5000);
      });
    } catch { if (!off()) again(); }
  }, [pk, open, meter]);
  const list = active ? Object.entries(voices).filter(([id]) => id !== myId).map(([id, ver]) => `${id}:${ver}`).sort().join(",") : "";
  useEffect(() => {
    const want = new Map(list ? list.split(",").map((item) => { const at = item.lastIndexOf(":"); return [item.slice(0, at), Number(item.slice(at + 1))] as const; }) : []);
    for (const [id, ear] of Array.from(ears.current)) if (want.get(id) !== ear.ver) drop(id);
    for (const [id, ver] of want) {
      if (ears.current.has(id)) continue;
      const audio = new Audio(); audio.autoplay = true; audio.muted = !live.current.hear(id);
      const ear: Ear = { ver, pc: null, audio, analyser: null, timer: 0, tries: 0, dead: false };
      ears.current.set(id, ear);
      void listen(id, ear);
    }
  }, [list, drop, listen]);
  useEffect(() => () => { for (const id of Array.from(ears.current.keys())) drop(id); }, [pk, drop]);

  // Who may be heard now, the speaking ring, and the microphone switch: four times a second.
  useEffect(() => {
    if (!active) { setSpeaking([]); return; }
    const loop = window.setInterval(() => {
      const now = live.current; const on = now.micOn && now.canSend; const talking: string[] = [];
      stream.current?.getAudioTracks().forEach((item) => { item.enabled = on; });
      if (on && micLevel.current && level(micLevel.current) > 0.05) talking.push(myId);
      for (const [id, ear] of ears.current) {
        const ok = now.hear(id);
        ear.audio.muted = !ok;
        if (ok && ear.analyser && level(ear.analyser) > 0.05) talking.push(id);
      }
      setSpeaking((old) => (old.join() === talking.join() ? old : talking));
    }, 250);
    // A browser that refused to play before the first tap: try again on every tap.
    const tap = () => { if (ctx.current?.state === "suspended") void ctx.current.resume(); for (const ear of ears.current.values()) if (ear.audio.srcObject && ear.audio.paused) void ear.audio.play().catch(() => undefined); };
    document.addEventListener("pointerdown", tap);
    return () => { window.clearInterval(loop); document.removeEventListener("pointerdown", tap); };
  }, [active, myId]);
  useEffect(() => { gone.current = false; return () => { gone.current = true; stream.current?.getTracks().forEach((item) => item.stop()); stream.current = null; void ctx.current?.close().catch(() => undefined); ctx.current = null; }; }, []);

  return { micOn, toggle, speaking, error, supported, release };
}
