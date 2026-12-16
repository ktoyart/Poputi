"use client";
import {
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
export function Fly({ children }: { children: React.ReactNode }) {
  const x = useMotionValue(0),
    y = useMotionValue(0),
    reduce = useReducedMotion();
  const spring = { stiffness: 92, damping: 19 };
  const rotateX = useSpring(y, spring),
    rotateY = useSpring(x, spring);
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="art"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{ rotateX, rotateY, transformPerspective: 950 }}
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== "mouse") return;
          const b = e.currentTarget.getBoundingClientRect();
          x.set(((e.clientX - b.left) / b.width - 0.5) * 12);
          y.set((0.5 - (e.clientY - b.top) / b.height) * 10);
        }}
        onPointerLeave={() => {
          x.set(0);
          y.set(0);
        }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
