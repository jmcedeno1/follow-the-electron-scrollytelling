import { useRef, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { scenes } from './data/scenes';

function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeSceneId, setActiveSceneId] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!activeSceneId || !videoRef.current) return;

    const scene = scenes.find((s) => s.id === activeSceneId);
    if (!scene) return;

    const video = videoRef.current;
    video.currentTime = scene.startTime;
    setIsPlaying(true);
    video.play();

    const handleEnded = () => {
      setIsPlaying(false);
    };

    video.addEventListener('ended', handleEnded);
    return () => video.removeEventListener('ended', handleEnded);
  }, [activeSceneId]);

  return (
    <div className="relative bg-[#0A0A12]" style={{ height: '900vh', scrollBehavior: 'smooth' }}>
      {/* Sticky video container */}
      <div className="sticky top-0 h-screen w-screen overflow-hidden">
        <video
          ref={videoRef}
          src="/videos/master.mp4"
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none" />

        {/* Scene overlays */}
        {scenes.map((scene) => (
          <SceneCard key={scene.id} scene={scene} isActive={activeSceneId === scene.id} isPlaying={isPlaying} />
        ))}

        {/* Progress indicator */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-20">
          <motion.div
            className="h-full bg-[#E8601C]"
            animate={{ width: `${(activeSceneId || 1) * (100 / 9)}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      {/* Scene sections for snap-scroll */}
      {scenes.map((scene) => (
        <SceneSection key={scene.id} scene={scene} onEnter={() => setActiveSceneId(scene.id)} />
      ))}
    </div>
  );
}

function SceneSection({ scene, onEnter }: { scene: typeof scenes[0]; onEnter: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onEnter();
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => observer.disconnect();
  }, [onEnter]);

  return (
    <div
      ref={ref}
      className="h-screen w-screen snap-start flex items-center justify-center bg-[#0A0A12]"
      style={{ scrollSnapAlign: 'start' }}
    >
      <div className="text-center text-white/40 text-sm">
        Scroll to load scene {scene.id}...
      </div>
    </div>
  );
}

function SceneCard({ scene, isActive, isPlaying }: { scene: typeof scenes[0]; isActive: boolean; isPlaying: boolean }) {
  return (
    <motion.div
      animate={{
        opacity: isActive ? 1 : 0,
        y: isActive ? 0 : 20,
      }}
      transition={{ duration: 0.4 }}
      className="absolute bottom-16 left-16 max-w-md z-10 pointer-events-none"
    >
      <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-lg p-6">
        <div className="text-xs tracking-[0.2em] text-[#E8601C] mb-2 font-medium">
          {scene.chapter}
        </div>
        <h2 className="text-3xl font-semibold text-white mb-3 tracking-tight">
          {scene.title}
        </h2>
        <p className="text-sm text-white/80 leading-relaxed">
          {scene.simple}
        </p>
        {isPlaying && (
          <div className="mt-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-[#E8601C] rounded-full animate-pulse" />
            <span className="text-xs text-white/50">Playing...</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default App;
