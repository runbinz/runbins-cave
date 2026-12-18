import { Volume2, VolumeX } from "lucide-react";
import { useState, useEffect } from "react";

// A quiet, looping music-box melody. Start the audio context only on user input.
export default function Music() {
  const [audio, setAudio] = useState<AudioContext | null>(null);
  useEffect(() => {
    if (!audio) return;
    let beat = 0;
    const notes = [
      62, 69, 76, 78, 81, 78, 76, 69, 59, 66, 74, 76, 78, 74, 69, 66, 55, 62,
      71, 74, 78, 76, 74, 71, 57, 64, 69, 71, 76, 71, 69, 64,
    ];
    function play(context: AudioContext) {
      const now = context.currentTime;
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.frequency.value =
        440 * 2 ** ((notes[beat++ % notes.length] - 69) / 12);
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(0.046, now + 0.03);
      volume.gain.exponentialRampToValueAtTime(0.0001, now + 3);
      tone.connect(volume).connect(context.destination);
      tone.start(now);
      tone.stop(now + 3);
    }
    play(audio);
    const loop = setInterval(() => play(audio), 540);
    return () => {
      clearInterval(loop);
      void audio.close();
    };
  }, [audio]);
  const title = audio ? "Mute music" : "Play music";
  return (
    <button
      className="sound glass"
      title={title}
      aria-label={title}
      onClick={() => setAudio(audio ? null : new AudioContext())}
    >
      {audio ? <Volume2 /> : <VolumeX />}
    </button>
  );
}
