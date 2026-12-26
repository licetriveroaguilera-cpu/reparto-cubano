export interface Transfer {
  to: string; // nombre del destinatario
  amount: number;
  day: number;
}

export interface VideoMemory {
  seen?: boolean;
  liked?: boolean;
  comments?: string[];
}

export interface CreatorVideo {
  key: string;
  creator: string;
  title: string;
  script: string;
  exclusive: boolean;
}

const CREATOR_VIDEOS: Record<string, Array<[string, string]>> = {
  Yosvani: [['Arreglo una motorina', 'Yosvani cambia un freno en plena acera y media cuadra opina.'], ['Truco para el apagón', 'Muestra cómo tiene todo cargado antes de que se vaya la luz.']],
  Dayana: [['Café con leche casero', 'Dayana cuela café y cuenta el chisme de la bodega.'], ['Outfit para la disco', 'Tres combinaciones con la misma blusa.']],
  Reinier: [['Partida de dominó', 'Reinier pierde con el doble nueve en la mano.'], ['Pesca en el Malecón', 'Dos horas, un pescado y muchas historias.']],
  Mayelín: [['Mi negocio por dentro', 'Mayelín explica cómo saca las cuentas del día.'], ['Baile en la azotea', 'Ensaya un paso nuevo al atardecer.']],
};

/** Cada creador publica un video por día de juego; los suscriptores ven además uno exclusivo */
export function videosOfDay(day: number, subscribedTo: string[]): CreatorVideo[] {
  return Object.entries(CREATOR_VIDEOS).flatMap(([creator, list]) =>
    list
      .map(([title, script], i) => ({ key: `${creator}_${day}_${i}`, creator, title, script, exclusive: i !== day % list.length }))
      .filter((v) => !v.exclusive || subscribedTo.includes(creator))
  );
}
