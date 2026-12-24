"use client";

import { useEffect, useRef } from "react";
import { ROLES, type RoleId } from "@/data/roles";

interface Props {
  chosen: RoleId;
  onChoose: (id: RoleId) => void;
  onClose: () => void;
}

const GROUPS = [...new Set(ROLES.map((role) => role.group))];

/** The cast list: twelve parts to play, set like the inside of a programme. */
export function CastList({ chosen, onChoose, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog className="cast" ref={dialog} onClose={onClose} aria-labelledby="cast-title" onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}>
      <div className="cast-page">
        <h2 id="cast-title">Which part do you want to play?</h2>
        <button type="button" className="plain cast-close" onClick={() => dialog.current?.close()}>
          Close
        </button>
        {GROUPS.map((group) => (
          <section key={group}>
            <h3>{group}</h3>
            <ul>
              {ROLES.filter((role) => role.group === group).map((role) => (
                <li key={role.id}>
                  <button
                    type="button"
                    aria-current={role.id === chosen || undefined}
                    onClick={() => {
                      onChoose(role.id);
                      dialog.current?.close();
                    }}
                  >
                    {role.name.join(" ")}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </dialog>
  );
}
