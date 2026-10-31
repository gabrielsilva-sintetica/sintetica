'use client';

// Os adaptadores dos ambientes que o Universo hospeda. Os dois já falam o contrato (`forwardRef` com `AmbienteHandle`):
// o mapa do Spider também aceita `embutida` e `aoViajarPara`; a galáxia só expõe o handle, e os links "Ver no mapa do Spider"
// dela são interceptados pelo Universo (Universo.tsx, `aoClicarNaGalaxia`), sem mexer no desenho dela.
// Este arquivo é o único lugar que importa a galáxia, para o resto do Universo não depender do desenho dela.
export { GalaxiaDaFrota as AmbienteGalaxia } from '../agentes/frota/GalaxiaDaFrota';
export { CartaComercial as AmbienteComercial } from '../clientes/comercial/CartaComercial';
