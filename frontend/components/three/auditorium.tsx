"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { invalidate } from "@react-three/fiber";
import { CanvasTexture, Color, Object3D, SRGBColorSpace, type InstancedMesh } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const SCREEN = { width: 9, height: 4, y: 2.9 };
const SEAT_GAP = 0.82;
const ROW_GAP = 1.2;
const ROW_RISE = 0.36;
const FIRST_ROW_Z = 3.6;

export interface RoomSeat { key: string | number; row: number; column: number; state: "free" | "taken" | "selected" }

const SEAT_COLORS = { free: new Color("#6b3a2a"), taken: new Color("#1d1613"), selected: new Color("#ff4d00") };

/** Floor position of a seat. The screen is at z = 0 and rows climb away from it. */
export function seatPosition(row: number, column: number, columns: number): [number, number, number] {
  return [(column - (columns - 1) / 2) * SEAT_GAP, row * ROW_RISE, FIRST_ROW_Z + row * ROW_GAP];
}

function seatGeometry() {
  const cushion = new RoundedBoxGeometry(0.6, 0.18, 0.55, 2, 0.06).translate(0, 0.42, 0);
  const back = new RoundedBoxGeometry(0.6, 0.72, 0.14, 2, 0.06).rotateX(0.14).translate(0, 0.78, 0.3);
  const left = new RoundedBoxGeometry(0.08, 0.3, 0.5, 1, 0.03).translate(-0.35, 0.52, 0.02);
  const right = left.clone().translate(0.7, 0, 0);
  return mergeGeometries([cushion, back, left, right]);
}

/** A film leader: the countdown frame shown before a reel starts. */
function screenTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1152;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (context) {
    const glow = context.createRadialGradient(576, 256, 40, 576, 256, 680);
    glow.addColorStop(0, "#fff6e6");
    glow.addColorStop(0.6, "#ffd9a6");
    glow.addColorStop(1, "#b5763f");
    context.fillStyle = glow;
    context.fillRect(0, 0, 1152, 512);
    context.strokeStyle = "rgba(60,30,15,.55)";
    context.lineWidth = 4;
    for (const radius of [150, 180]) { context.beginPath(); context.arc(576, 256, radius, 0, Math.PI * 2); context.stroke(); }
    context.beginPath();
    context.moveTo(0, 256); context.lineTo(1152, 256);
    context.moveTo(576, 0); context.lineTo(576, 512);
    context.stroke();
    context.fillStyle = "rgba(60,30,15,.8)";
    context.font = "900 230px sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("3", 576, 270);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function Auditorium({ seats, rows, columns }: { seats: RoomSeat[]; rows: number; columns: number }) {
  const mesh = useRef<InstancedMesh>(null);
  const geometry = useMemo(() => seatGeometry(), []);
  const texture = useMemo(() => screenTexture(), []);
  const width = columns * SEAT_GAP + 5;

  useLayoutEffect(() => {
    const target = mesh.current;
    if (!target) return;
    const marker = new Object3D();
    seats.forEach((seat, index) => {
      marker.position.set(...seatPosition(seat.row, seat.column, columns));
      marker.updateMatrix();
      target.setMatrixAt(index, marker.matrix);
      target.setColorAt(index, SEAT_COLORS[seat.state]);
    });
    target.instanceMatrix.needsUpdate = true;
    if (target.instanceColor) target.instanceColor.needsUpdate = true;
    target.computeBoundingSphere();
    invalidate();
  }, [seats, columns]);

  return (
    <group>
      <mesh position={[0, SCREEN.y, 0]}>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <pointLight position={[0, SCREEN.y, 2]} intensity={45} distance={22} decay={1.6} color="#ffd2a0" />
      <instancedMesh key={seats.length} ref={mesh} args={[geometry, undefined, seats.length]}>
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      {Array.from({ length: rows }, (_, row) => (
        <mesh key={row} position={[0, row * ROW_RISE - 0.5, FIRST_ROW_Z + row * ROW_GAP + 0.1]}>
          <boxGeometry args={[width, 1, ROW_GAP]} />
          <meshStandardMaterial color="#1b1412" roughness={0.95} />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 1.4]}>
        <planeGeometry args={[width, 6]} />
        <meshStandardMaterial color="#1b1412" roughness={0.9} />
      </mesh>
    </group>
  );
}
