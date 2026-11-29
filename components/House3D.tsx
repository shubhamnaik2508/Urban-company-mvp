"use client";
// A cutaway "dollhouse" in pure CSS 3D (no WebGL, no extra library): ~16 cuboids, transform/opacity only.
// The camera angle, roof lift and room glows are driven by scroll progress passed in from ScrollStory.
import { motion, type MotionValue } from "motion/react";

type C = { w: number; h: number; d: number; x?: number; y?: number; z?: number; tone?: "wall" | "floor" | "item" | "dark" | "accent" | "green" | "purple" };

function Cuboid({ w, h, d, x = 0, y = 0, z = 0, tone = "item" }: C) {
  const f = (style: React.CSSProperties, cls: string) => <div className={`h3-face ${cls} t-${tone}`} style={style} />;
  return (
    <div className="h3-cube" style={{ transform: `translate3d(${x}px, ${y}px, ${z}px)` }}>
      {f({ width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, transform: `translateZ(${d / 2}px)` }, "front")}
      {f({ width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, transform: `rotateY(180deg) translateZ(${d / 2}px)` }, "back")}
      {f({ width: d, height: h, marginLeft: -d / 2, marginTop: -h / 2, transform: `rotateY(90deg) translateZ(${w / 2}px)` }, "side")}
      {f({ width: d, height: h, marginLeft: -d / 2, marginTop: -h / 2, transform: `rotateY(-90deg) translateZ(${w / 2}px)` }, "side")}
      {f({ width: w, height: d, marginLeft: -w / 2, marginTop: -d / 2, transform: `rotateX(90deg) translateZ(${h / 2}px)` }, "top")}
    </div>
  );
}
// A flat tinted plane lying on the floor (for room glows).
const FloorTint = ({ w, d, x, opacity, tone }: { w: number; d: number; x: number; opacity: MotionValue<number>; tone: "green" | "purple" }) => (
  <motion.div className={`h3-tint t-${tone}`} style={{ width: w, height: d, marginLeft: -w / 2, marginTop: -d / 2, opacity, transform: `translate3d(${x}px, -2px, 0) rotateX(90deg)` }} />
);

const W = 360, D = 220, H = 140;

export default function House3D({ camera, roofY, roofOpacity, bathGlow, kitchenGlow, dropOpacity }: {
  camera: MotionValue<string>; roofY: MotionValue<number>; roofOpacity: MotionValue<number>; bathGlow: MotionValue<number>; kitchenGlow: MotionValue<number>; dropOpacity: MotionValue<number>;
}) {
  return (
    <div className="h3-view">
      <motion.div className="h3-world" style={{ transform: camera }}>
        {/* floor + walls (front left open, like a dollhouse) */}
        <Cuboid w={W + 16} h={10} d={D + 16} y={5} tone="floor" />
        <Cuboid w={W} h={H} d={8} y={-H / 2} z={-D / 2 + 4} tone="wall" />
        <Cuboid w={8} h={H} d={D} x={-W / 2 + 4} y={-H / 2} tone="wall" />
        <Cuboid w={8} h={H} d={D} x={W / 2 - 4} y={-H / 2} tone="wall" />
        <Cuboid w={6} h={H} d={D - 30} x={-60} y={-H / 2} z={-15} tone="wall" />
        <Cuboid w={6} h={H} d={D - 30} x={60} y={-H / 2} z={-15} tone="wall" />
        <FloorTint w={112} d={D - 8} x={-118} opacity={bathGlow} tone="green" />
        <FloorTint w={112} d={D - 8} x={118} opacity={kitchenGlow} tone="purple" />
        {/* bathroom: tub + shower */}
        <Cuboid w={78} h={28} d={46} x={-118} y={-14} z={30} tone="item" />
        <Cuboid w={6} h={86} d={6} x={-160} y={-43} z={-92} tone="dark" />
        <Cuboid w={26} h={6} d={6} x={-148} y={-86} z={-92} tone="dark" />
        {/* living: sofa + lamp */}
        <Cuboid w={86} h={22} d={38} x={0} y={-11} z={-58} tone="item" />
        <Cuboid w={86} h={38} d={10} x={0} y={-19} z={-82} tone="item" />
        <Cuboid w={6} h={70} d={6} x={34} y={-35} z={30} tone="dark" />
        <Cuboid w={22} h={14} d={22} x={34} y={-74} z={30} tone="accent" />
        {/* kitchen: counter + tap + the drip */}
        <Cuboid w={98} h={46} d={44} x={118} y={-23} z={-76} tone="item" />
        <Cuboid w={6} h={28} d={6} x={110} y={-60} z={-86} tone="dark" />
        <Cuboid w={26} h={6} d={6} x={120} y={-74} z={-86} tone="dark" />
        <motion.div className="h3-drop-wrap" style={{ opacity: dropOpacity, transform: "translate3d(131px, -70px, -86px)" }}><div className="h3-drop" /></motion.div>
        {/* roof slab lifts off to open the house */}
        <motion.div className="h3-roof" style={{ y: roofY, opacity: roofOpacity }}>
          <Cuboid w={W + 24} h={10} d={D + 24} y={-H - 5} tone="dark" />
        </motion.div>
      </motion.div>
    </div>
  );
}
