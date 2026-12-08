"use client";

import { useYo } from "../_lib/store";
import { InicioEncargado } from "./InicioEncargado";
import { InicioMaestra } from "./InicioMaestra";

// La misma ruta muestra el panel de trabajo de la maestra o el feed de la familia.
export function Inicio() {
  return useYo().rol === "Maestra" ? <InicioMaestra /> : <InicioEncargado />;
}
