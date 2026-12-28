"use client";

import { useMemo } from "react";
import { CanvasTexture, ExtrudeGeometry, Shape, ShapeGeometry, SRGBColorSpace } from "three";
import type { ThreeElements } from "@react-three/fiber";

const WIDTH = 3.2;
const HEIGHT = 1.5;
const DEPTH = 0.05;
const NOTCH = 0.16;
const NOTCH_X = 0.85;

export interface TicketText { title: string; detail: string; stub: string }

function ticketShape() {
  const w = WIDTH / 2;
  const h = HEIGHT / 2;
  const shape = new Shape();
  shape.moveTo(-w, -h);
  shape.lineTo(NOTCH_X - NOTCH, -h);
  shape.absarc(NOTCH_X, -h, NOTCH, Math.PI, 0, true);
  shape.lineTo(w, -h);
  shape.lineTo(w, h);
  shape.lineTo(NOTCH_X + NOTCH, h);
  shape.absarc(NOTCH_X, h, NOTCH, 0, Math.PI, true);
  shape.lineTo(-w, h);
  shape.closePath();
  return shape;
}

function clip(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (context.measureText(text).width <= maxWidth) return text;
  let end = text.length;
  while (end > 0 && context.measureText(`${text.slice(0, end)}…`).width > maxWidth) end -= 1;
  return `${text.slice(0, end).trimEnd()}…`;
}

function ticketTexture({ title, detail, stub }: TicketText) {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 600;
  const context = canvas.getContext("2d");
  if (context) {
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    context.fillStyle = "#f6efe6";
    context.fillRect(0, 0, 1280, 600);
    context.fillStyle = "#ff4d00";
    context.fillRect(980, 0, 300, 600);
    context.fillStyle = "#0b0908";
    context.font = `700 44px ${family}`;
    context.fillText("FRAME", 70, 110);
    context.font = `900 112px ${family}`;
    context.fillText(clip(context, title, 840), 66, 345);
    context.font = `600 52px ${family}`;
    context.fillText(clip(context, detail, 840), 70, 500);
    context.setLineDash([14, 16]);
    context.lineWidth = 5;
    context.strokeStyle = "#0b0908";
    context.beginPath();
    context.moveTo(980, 80);
    context.lineTo(980, 520);
    context.stroke();
    context.translate(1130, 300);
    context.rotate(-Math.PI / 2);
    context.textAlign = "center";
    context.font = `900 84px ${family}`;
    context.fillText(clip(context, stub, 460), 0, 30);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  // ShapeGeometry uses its x/y coordinates as UVs; map them to 0–1.
  texture.repeat.set(1 / WIDTH, 1 / HEIGHT);
  texture.offset.set(0.5, 0.5);
  return texture;
}

/** A printed paper ticket. Text is drawn on a 2D canvas, so no 3D font has to be downloaded. */
export function Ticket({ title, detail, stub, ...props }: TicketText & Omit<ThreeElements["group"], "title">) {
  const [body, face] = useMemo(() => {
    const shape = ticketShape();
    return [
      new ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 20 }),
      new ShapeGeometry(shape, 20),
    ];
  }, []);
  const texture = useMemo(() => ticketTexture({ title, detail, stub }), [title, detail, stub]);

  return (
    <group {...props}>
      <mesh geometry={body} position-z={-DEPTH / 2}><meshStandardMaterial color="#e9dccb" roughness={0.75} /></mesh>
      <mesh geometry={face} position-z={DEPTH / 2 + 0.014}><meshStandardMaterial map={texture} roughness={0.6} /></mesh>
      <mesh geometry={face} position-z={-DEPTH / 2 - 0.014} rotation-y={Math.PI} scale-x={-1}><meshStandardMaterial color="#ff4d00" roughness={0.7} side={2} /></mesh>
    </group>
  );
}
