// Lugar de trabajo de cada empleo estatal
export const JOB_SITES: Array<{ jobId: string; name: string; short: string; x: number; z: number; color: number }> = [
  { jobId: 'barrendero', name: 'Base de Comunales', short: 'Comunales', x: -18, z: -118, color: 0x5f8f4a },
  { jobId: 'cartero', name: 'Correos de Cuba', short: 'Correos', x: -4, z: -118, color: 0x2f6fb0 },
  { jobId: 'sereno', name: 'Oficina de Serenos', short: 'Serenos', x: 9, z: -118, color: 0x5a4a7a },
  { jobId: 'cajero_estatal', name: 'Bodega Estatal', short: 'Dependiente', x: 26, z: -118, color: 0xc08a3e },
  { jobId: 'electrico', name: 'Empresa Eléctrica', short: 'Eléctrica', x: 38, z: -118, color: 0xd9b830 },
];

export const JOB_SITE_RANGE = 9;

/** Puerta del edificio: delante de la fachada */
export const doorZ = (z: number) => z + 6;
