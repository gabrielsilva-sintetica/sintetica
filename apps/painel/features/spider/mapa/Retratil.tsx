'use client';

// O grupo retrátil do mapa: o componente é do motor (lib/universo/Retratil.tsx); aqui só entram o prefixo da chave de
// armazenamento (os estados já lembrados continuam valendo) e as classes do CSS do mapa (posição e visual de cada grupo).
import React from 'react';
import { Retratil as RetratilDoMotor, lembrado as lembradoDoMotor, lembrar as lembrarDoMotor, type RetratilProps } from '../../../lib/universo/Retratil';
import estilos from './mapa.module.css';

const PREFIXO = 'sintetica:spider:mapa:retratil:';

export const lembrado = (id: string, padrao: boolean): boolean => lembradoDoMotor(id, padrao, PREFIXO);
export const lembrar = (id: string, aberto: boolean): void => lembrarDoMotor(id, aberto, PREFIXO);

export function Retratil(props: Omit<RetratilProps, 'prefixo' | 'estilos'>) {
  return <RetratilDoMotor {...props} prefixo={PREFIXO} estilos={estilos} />;
}
