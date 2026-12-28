"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { Auditorium, SCREEN, seatPosition, type RoomSeat } from "@/components/three/auditorium";
import { SceneCanvas } from "@/components/three/scene-canvas";
import type { SceneState } from "@/components/three/scene-slot";
import { seatColumns, seatRows } from "@/lib/seat-layout";
import type { MovieSeat } from "@/types";

const EYE_HEIGHT = 1.2;

function SeatedCamera({ eye, still }: { eye: [number, number, number]; still: boolean }) {
  const [x, y, z] = eye;
  const invalidate = useThree((state) => state.invalidate);
  const target = useRef(new Vector3());
  const placed = useRef(false);

  useEffect(() => {
    target.current.set(x, y, z);
    invalidate();
  }, [x, y, z, invalidate]);

  useFrame(({ camera }, delta) => {
    if (still || !placed.current) camera.position.copy(target.current);
    else camera.position.lerp(target.current, 1 - Math.exp(-4 * delta));
    placed.current = true;
    camera.lookAt(0, SCREEN.y - 0.5, 0);
  });
  return null;
}

/** The room as seen from one seat. Purely visual: seats are chosen on the 2D map. */
export default function AuditoriumScene({ seats, selected, viewFrom, ...scene }: SceneState & { seats: MovieSeat[]; selected: number[]; viewFrom: number }) {
  const { room, rows, columns } = useMemo(() => {
    const grouped = seatRows(seats);
    return {
      rows: grouped.length,
      columns: seatColumns(grouped),
      room: grouped.flatMap((row, rowIndex) => row.seats.map((item, column): RoomSeat => ({
        key: item.seat.id,
        row: rowIndex,
        column,
        state: selected.includes(item.seat.id) ? "selected" : item.status === "AVAILABLE" ? "free" : "taken",
      }))),
    };
  }, [seats, selected]);

  const own = room.find((seat) => seat.key === viewFrom) ?? room[0];
  const [x, y, z] = own ? seatPosition(own.row, own.column, columns) : [0, 0, 6];

  return (
    <SceneCanvas {...scene} camera={{ fov: 62, near: 0.05 }}>
      <color attach="background" args={["#0b0908"]} />
      <ambientLight intensity={0.35} color="#ffd9b0" />
      <Auditorium seats={room} rows={rows} columns={columns} />
      <SeatedCamera eye={[x, y + EYE_HEIGHT, z - 0.1]} still={scene.still} />
    </SceneCanvas>
  );
}
